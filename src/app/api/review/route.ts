import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { addXp } from '@/lib/server-xp'
import { XP_REVIEW, XP_EXPLAIN_BONUS } from '@/lib/gamification'

export const dynamic = 'force-dynamic'

// Leitner box intervals (days) by box level
const BOX_INTERVALS: Record<number, number> = { 1: 1, 2: 3, 3: 7, 4: 14, 5: 30 }

function todayStr() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`
}

// GET — cards due for review + never-seen cards (?mode=weak for weak-spot drill)
export async function GET(req: NextRequest) {
  try {
    const now = new Date()
    const mode = req.nextUrl.searchParams.get('mode')

    if (mode === 'weak') {
      const weakProgress = await db.progress.findMany({
        where: { wrongCount: { gt: 0 } },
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
      where: { nextReviewAt: { lte: now } },
      include: {
        question: {
          include: { topic: { select: { id: true, name: true, color: true, icon: true } } },
        },
      },
      orderBy: { nextReviewAt: 'asc' },
    })

    const fresh = await db.question.findMany({
      where: { progress: { is: null } },
      include: { topic: { select: { id: true, name: true, color: true, icon: true } } },
      take: 20,
    })

    const upcoming = await db.progress.count({
      where: { nextReviewAt: { gt: now } },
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
    const { questionId, rating, confidence, explanation } = await req.json()
    if (!questionId || !['AGAIN', 'HARD', 'GOOD', 'EASY'].includes(rating)) {
      return NextResponse.json({ error: 'Invalid rating' }, { status: 400 })
    }

    const existing = await db.progress.findUnique({
      where: { questionId: Number(questionId) },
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
      ? await db.progress.update({ where: { questionId: Number(questionId) }, data })
      : await db.progress.create({ data: { questionId: Number(questionId), ...data } })

    // daily log (streak ke liye)
    await db.studyLog.upsert({
      where: { date: todayStr() },
      create: { date: todayStr(), reviewed: 1 },
      update: { reviewed: { increment: 1 } },
    })

    // --- new: detailed review log (powers calibration + analytics) ---
    const explained = typeof explanation === 'string' && explanation.trim().length >= 20
    await db.reviewLog.create({
      data: {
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

    // --- new: Feynman explanation saved as a note ---
    if (explained) {
      await db.note.create({
        data: { questionId: Number(questionId), content: `✍️ My explanation: ${explanation.trim()}` },
      })
    }

    // --- new: XP reward ---
    const xpGained =
      (XP_REVIEW[rating] ?? 5) + (explained ? XP_EXPLAIN_BONUS : 0)
    const { totalXp, level } = await addXp(xpGained)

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
