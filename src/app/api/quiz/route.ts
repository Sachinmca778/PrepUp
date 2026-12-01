import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSessionUser } from '@/lib/auth'
import { addXp } from '@/lib/server-xp'
import { XP_MOCK_PER_CORRECT, XP_MOCK_PERFECT_BONUS } from '@/lib/gamification'
import { istDateString } from '@/lib/ist-date'
import { getUserSelectedTopicIds } from '@/lib/user-scope'

export const dynamic = 'force-dynamic'

// POST — build a random quiz
export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser(req)
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { topicId, difficulty, count } = await req.json()
    const n = Math.min(Math.max(Number(count) || 10, 5), 20)

    const where: Record<string, unknown> = {}
    if (topicId && topicId !== 'all') {
      where.topicId = Number(topicId)
    } else {
      const selectedTopicIds = await getUserSelectedTopicIds(user.id)
      if (selectedTopicIds) where.topicId = { in: selectedTopicIds }
    }
    if (difficulty && difficulty !== 'all') where.difficulty = difficulty

    const all = await db.question.findMany({
      where,
      select: {
        id: true,
        question: true,
        answer: true,
        answerHi: true,
        explanation: true,
        explanationHi: true,
        codeExample: true,
        difficulty: true,
        topic: { select: { name: true } },
      },
    })

    const shuffled = all.sort(() => Math.random() - 0.5).slice(0, n)
    return NextResponse.json(shuffled)
  } catch (e) {
    console.error('quiz error', e)
    return NextResponse.json({ error: 'Failed to build quiz' }, { status: 500 })
  }
}

// PUT — save an attempt (to the logged-in user's account)
export async function PUT(req: NextRequest) {
  try {
    const user = await getSessionUser(req)
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { topicId, totalQuestions, correct, timeTakenSec } = await req.json()
    if (totalQuestions == null || correct == null) {
      return NextResponse.json({ error: 'Invalid payload' }, { status: 400 })
    }
    const attempt = await db.quizAttempt.create({
      data: {
        userId: user.id,
        topicId: topicId ? Number(topicId) : null,
        totalQuestions: Number(totalQuestions),
        correct: Number(correct),
        timeTakenSec: Number(timeTakenSec) || 0,
      },
    })

    // count towards daily study activity (streak + heatmap) — IST day bucket
    const dateStr = istDateString()
    await db.studyLog.upsert({
      where: { userId_date: { userId: user.id, date: dateStr } },
      create: { userId: user.id, date: dateStr, reviewed: Number(totalQuestions) },
      update: { reviewed: { increment: Number(totalQuestions) } },
    })

    // XP: +15 per correct, +50 bonus for a 90%+ score on 5+ questions
    const total = Number(totalQuestions)
    const pct = total > 0 ? (Number(correct) / total) * 100 : 0
    const xpGained =
      Number(correct) * XP_MOCK_PER_CORRECT + (pct >= 90 && total >= 5 ? XP_MOCK_PERFECT_BONUS : 0)
    const { totalXp, level } = await addXp(user.id, xpGained)

    return NextResponse.json({ ...attempt, xpGained, totalXp, level }, { status: 201 })
  } catch (e) {
    console.error('quiz attempt error', e)
    return NextResponse.json({ error: 'Failed to save attempt' }, { status: 500 })
  }
}
