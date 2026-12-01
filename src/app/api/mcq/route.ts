import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSessionUser } from '@/lib/auth'
import { addXp } from '@/lib/server-xp'
import { XP_MOCK_PER_CORRECT, XP_MOCK_PERFECT_BONUS } from '@/lib/gamification'
import { istDateString } from '@/lib/ist-date'
import { getUserSelectedTopicIds } from '@/lib/user-scope'

export const dynamic = 'force-dynamic'

/** Fields safe to send to the client — correctIndex & explanation are withheld
 *  until the answer is checked, so the test can't be peeked in devtools. */
const publicSelect = {
  id: true,
  question: true,
  optionA: true,
  optionB: true,
  optionC: true,
  optionD: true,
  codeExample: true,
  difficulty: true,
  tags: true,
  topic: { select: { id: true, name: true, color: true, icon: true, category: true } },
} as const

// GET — list MCQs (for browsing / counts)
export async function GET(req: NextRequest) {
  try {
    const user = await getSessionUser(req)
    const selectedTopicIds = user ? await getUserSelectedTopicIds(user.id) : null
    const sp = req.nextUrl.searchParams
    const where: Record<string, unknown> = {}
    const topicId = sp.get('topicId')
    const difficulty = sp.get('difficulty')
    const search = sp.get('search')
    if (topicId && topicId !== 'all') where.topicId = Number(topicId)
    else if (selectedTopicIds) where.topicId = { in: selectedTopicIds }
    if (difficulty && difficulty !== 'all') where.difficulty = difficulty
    if (search?.trim()) {
      where.OR = [
        { question: { contains: search.trim() } },
        { tags: { contains: search.trim() } },
      ]
    }
    const mcqs = await db.mcqQuestion.findMany({
      where,
      select: publicSelect,
      orderBy: { id: 'asc' },
    })
    return NextResponse.json(mcqs)
  } catch (e) {
    console.error('mcq GET error', e)
    return NextResponse.json({ error: 'Failed to load MCQs' }, { status: 500 })
  }
}

// POST — three actions:
//  { action: 'test',  topicId?, difficulty?, count }          -> random test questions (no answers)
//  { action: 'check', questionId, choice }                    -> verify one answer (practice mode)
//  { action: 'submit', answers: [{questionId, choice}], timeTakenSec, topicId? } -> grade + save attempt
export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser(req)
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await req.json()
    const action = body.action as string

    // ---- build a test ----
    if (action === 'test') {
      const where: Record<string, unknown> = {}
      if (body.topicId && body.topicId !== 'all') {
        where.topicId = Number(body.topicId)
      } else {
        const selectedTopicIds = await getUserSelectedTopicIds(user.id)
        if (selectedTopicIds) where.topicId = { in: selectedTopicIds }
      }
      if (body.difficulty && body.difficulty !== 'all') where.difficulty = body.difficulty
      const n = Math.min(Math.max(Number(body.count) || 10, 1), 50)
      const all = await db.mcqQuestion.findMany({ where, select: publicSelect })
      const shuffled = all.sort(() => Math.random() - 0.5).slice(0, n)
      return NextResponse.json({ questions: shuffled, available: all.length })
    }

    // ---- check a single answer (practice mode) ----
    if (action === 'check') {
      const q = await db.mcqQuestion.findUnique({
        where: { id: Number(body.questionId) },
        select: { id: true, correctIndex: true, explanation: true, explanationHi: true },
      })
      if (!q) return NextResponse.json({ error: 'Question not found' }, { status: 404 })
      return NextResponse.json({
        questionId: q.id,
        correct: Number(body.choice) === q.correctIndex,
        correctIndex: q.correctIndex,
        explanation: q.explanation,
        explanationHi: q.explanationHi,
      })
    }

    // ---- submit a full attempt (exam mode) ----
    if (action === 'submit') {
      const answers: { questionId: number; choice: number | null }[] = Array.isArray(body.answers)
        ? body.answers
        : []
      if (answers.length === 0) {
        return NextResponse.json({ error: 'No answers submitted' }, { status: 400 })
      }
      const ids = answers.map((a) => Number(a.questionId))
      const rows = await db.mcqQuestion.findMany({
        where: { id: { in: ids } },
        select: {
          id: true,
          question: true,
          optionA: true,
          optionB: true,
          optionC: true,
          optionD: true,
          correctIndex: true,
          explanation: true,
          explanationHi: true,
          codeExample: true,
          difficulty: true,
          topic: { select: { name: true } },
        },
      })
      const byId = new Map(rows.map((r) => [r.id, r]))

      let correct = 0
      let answered = 0
      const results = answers.map((a) => {
        const q = byId.get(Number(a.questionId))
        const choice = a.choice === null || a.choice === undefined ? null : Number(a.choice)
        const isCorrect = !!q && choice !== null && choice === q.correctIndex
        if (choice !== null) answered++
        if (isCorrect) correct++
        return {
          questionId: a.questionId,
          choice,
          correctIndex: q?.correctIndex ?? null,
          correct: isCorrect,
          explanation: q?.explanation ?? null,
          explanationHi: q?.explanationHi ?? null,
        }
      })

      const total = answers.length
      const timeTakenSec = Math.max(0, Number(body.timeTakenSec) || 0)

      const attempt = await db.quizAttempt.create({
        data: {
          userId: user.id,
          topicId: body.topicId && body.topicId !== 'all' ? Number(body.topicId) : null,
          totalQuestions: total,
          correct,
          timeTakenSec,
          mode: 'MCQ',
        },
      })

      // daily study activity (streak + heatmap) — IST day bucket
      const dateStr = istDateString()
      await db.studyLog.upsert({
        where: { userId_date: { userId: user.id, date: dateStr } },
        create: { userId: user.id, date: dateStr, reviewed: total },
        update: { reviewed: { increment: total } },
      })

      // XP: +15 per correct, +50 bonus for 90%+ on 5+ questions
      const pct = total > 0 ? (correct / total) * 100 : 0
      const xpGained =
        correct * XP_MOCK_PER_CORRECT + (pct >= 90 && total >= 5 ? XP_MOCK_PERFECT_BONUS : 0)
      const { totalXp, level } = await addXp(user.id, xpGained)

      return NextResponse.json({
        attemptId: attempt.id,
        total,
        answered,
        correct,
        scorePct: Math.round(pct),
        timeTakenSec,
        xpGained,
        totalXp,
        level,
        results,
      })
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 })
  } catch (e) {
    console.error('mcq POST error', e)
    return NextResponse.json({ error: 'MCQ request failed' }, { status: 500 })
  }
}
