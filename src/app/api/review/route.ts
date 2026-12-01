import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSessionUser } from '@/lib/auth'
import { addXp } from '@/lib/server-xp'
import { XP_REVIEW, XP_EXPLAIN_BONUS } from '@/lib/gamification'
import { istDateString } from '@/lib/ist-date'
import { getUserSelectedTopicIds } from '@/lib/user-scope'

export const dynamic = 'force-dynamic'

// Leitner box intervals (days) by box level
const BOX_INTERVALS: Record<number, number> = { 1: 1, 2: 3, 3: 7, 4: 14, 5: 30 }

// GET — cards due for review + never-seen cards (?mode=weak for weak-spot drill)
export async function GET(req: NextRequest) {
  try {
    const user = await getSessionUser(req)
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const now = new Date()
    const mode = req.nextUrl.searchParams.get('mode')
    const selectedTopicIds = await getUserSelectedTopicIds(user.id)
    const topicWhere = selectedTopicIds ? { topicId: { in: selectedTopicIds } } : undefined

    if (mode === 'weak') {
      const weakProgress = await db.progress.findMany({
        where: {
          userId: user.id,
          wrongCount: { gt: 0 },
          ...(topicWhere ? { question: topicWhere } : {}),
        },
        include: {
          question: {
            include: { topic: { select: { id: true, name: true, color: true, icon: true } } },
          },
        },
        orderBy: [{ wrongCount: 'desc' }, { box: 'asc' }],
        take: 20,
      })

      const weak = weakProgress.map((p) => ({
        id: p.question.id,
        question: p.question.question,
        answer: p.question.answer,
        explanation: p.question.explanation,
        explanationHi: p.question.explanationHi,
        answerHi: p.question.answerHi,
        diagram: p.question.diagram,
        memoryHook: p.question.memoryHook,
        hint: p.question.hint,
        codeExample: p.question.codeExample,
        difficulty: p.question.difficulty,
        topic: p.question.topic,
        progress: {
          status: p.status,
          box: p.box,
          nextReviewAt: p.nextReviewAt,
          revisionCount: p.revisionCount,
          correctCount: p.correctCount,
          wrongCount: p.wrongCount,
        },
      }))

      return NextResponse.json({ due: weak, fresh: [], upcoming: 0, weakMode: true })
    }

    const dueProgress = await db.progress.findMany({
      where: {
        userId: user.id,
        nextReviewAt: { lte: now },
        ...(topicWhere ? { question: topicWhere } : {}),
      },
      include: {
        question: {
          include: { topic: { select: { id: true, name: true, color: true, icon: true } } },
        },
      },
      orderBy: { nextReviewAt: 'asc' },
    })

    // "fresh" = questions the CURRENT user has never seen
    const myProgress = await db.progress.findMany({
      where: { userId: user.id },
      select: { questionId: true },
    })
    const seenIds = myProgress.map((p) => p.questionId)
    const fresh = await db.question.findMany({
      where: {
        ...(seenIds.length ? { id: { notIn: seenIds } } : {}),
        ...(topicWhere ?? {}),
      },
      include: { topic: { select: { id: true, name: true, color: true, icon: true } } },
      take: 20,
    })

    const upcoming = await db.progress.count({
      where: {
        userId: user.id,
        nextReviewAt: { gt: now },
        ...(topicWhere ? { question: topicWhere } : {}),
      },
    })

    const due = dueProgress.map((p) => ({
      id: p.question.id,
      question: p.question.question,
      answer: p.question.answer,
      explanation: p.question.explanation,
      explanationHi: p.question.explanationHi,
      answerHi: p.question.answerHi,
      diagram: p.question.diagram,
      memoryHook: p.question.memoryHook,
      hint: p.question.hint,
      codeExample: p.question.codeExample,
      difficulty: p.question.difficulty,
      topic: p.question.topic,
      progress: {
        status: p.status,
        box: p.box,
        nextReviewAt: p.nextReviewAt,
        revisionCount: p.revisionCount,
        correctCount: p.correctCount,
        wrongCount: p.wrongCount,
      },
    }))

    return NextResponse.json({
      due,
      fresh: fresh.map((q) => ({ ...q, progress: null })),
      upcoming,
    })
  } catch (e) {
    console.error('review GET error', e)
    return NextResponse.json({ error: 'Failed to load review queue' }, { status: 500 })
  }
}

// POST — submit a rating for one card
export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser(req)
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { questionId, rating, confidence, explanation } = await req.json()
    if (!questionId || !['AGAIN', 'HARD', 'GOOD', 'EASY'].includes(rating)) {
      return NextResponse.json({ error: 'Invalid rating' }, { status: 400 })
    }

    const existing = await db.progress.findUnique({
      where: { userId_questionId: { userId: user.id, questionId: Number(questionId) } },
    })
    const box = existing?.box ?? 0
    const now = new Date()

    let newBox = box
    let nextDays = 1

    if (rating === 'AGAIN') {
      newBox = 1
      nextDays = 1
    } else if (rating === 'HARD') {
      newBox = Math.max(1, box)
      nextDays = 2
    } else if (rating === 'GOOD') {
      newBox = Math.min(5, box + 1)
      nextDays = BOX_INTERVALS[newBox] ?? 1
    } else {
      // EASY
      newBox = Math.min(5, box + 2)
      nextDays = BOX_INTERVALS[newBox] ?? 3
    }

    const nextReviewAt = new Date(now.getTime() + nextDays * 24 * 60 * 60 * 1000)

    const status =
      newBox >= 4 ? 'LEARNED' : rating === 'AGAIN' ? 'REVISE' : (existing?.status ?? 'NEW')

    const data = {
      status,
      box: newBox,
      nextReviewAt,
      lastReviewedAt: now,
      revisionCount: (existing?.revisionCount ?? 0) + 1,
      correctCount: (existing?.correctCount ?? 0) + (rating === 'GOOD' || rating === 'EASY' ? 1 : 0),
      wrongCount: (existing?.wrongCount ?? 0) + (rating === 'AGAIN' ? 1 : 0),
    }

    const progress = existing
      ? await db.progress.update({
          where: { userId_questionId: { userId: user.id, questionId: Number(questionId) } },
          data,
        })
      : await db.progress.create({
          data: { userId: user.id, questionId: Number(questionId), ...data },
        })

    // daily log (streak ke liye) — IST day bucket
    const today = istDateString()
    await db.studyLog.upsert({
      where: { userId_date: { userId: user.id, date: today } },
      create: { userId: user.id, date: today, reviewed: 1 },
      update: { reviewed: { increment: 1 } },
    })

    // --- detailed review log (powers calibration + analytics) ---
    const explained = typeof explanation === 'string' && explanation.trim().length >= 20
    await db.reviewLog.create({
      data: {
        userId: user.id,
        questionId: Number(questionId),
        rating,
        confidence:
          confidence != null && Number(confidence) >= 1 && Number(confidence) <= 5
            ? Number(confidence)
            : null,
        recalled: rating === 'GOOD' || rating === 'EASY',
        explained,
        mode: 'SRS',
      },
    })

    // --- Feynman explanation saved as a note (for this user) ---
    if (explained) {
      await db.note.create({
        data: {
          userId: user.id,
          questionId: Number(questionId),
          content: `✍️ My explanation: ${explanation.trim()}`,
        },
      })
    }

    // --- XP reward (this user's account) ---
    const xpGained =
      (XP_REVIEW[rating] ?? 5) + (explained ? XP_EXPLAIN_BONUS : 0)
    const { totalXp, level } = await addXp(user.id, xpGained)

    return NextResponse.json({
      ok: true,
      box: progress.box,
      nextReviewAt: progress.nextReviewAt,
      status: progress.status,
      noteSaved: explained,
      xpGained,
      totalXp,
      level,
    })
  } catch (e) {
    console.error('review POST error', e)
    return NextResponse.json({ error: 'Failed to save review' }, { status: 500 })
  }
}
