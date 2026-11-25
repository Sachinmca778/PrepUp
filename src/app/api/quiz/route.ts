import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export const dynamic = 'force-dynamic'

// POST — build a random quiz
export async function POST(req: NextRequest) {
  try {
    const { topicId, difficulty, count } = await req.json()
    const n = Math.min(Math.max(Number(count) || 10, 5), 20)

    const where: Record<string, unknown> = {}
    if (topicId && topicId !== 'all') where.topicId = Number(topicId)
    if (difficulty && difficulty !== 'all') where.difficulty = difficulty

    const all = await db.question.findMany({
      where,
      select: {
        id: true,
        question: true,
        answer: true,
        explanation: true,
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

// PUT — save an attempt
export async function PUT(req: NextRequest) {
  try {
    const { topicId, totalQuestions, correct, timeTakenSec } = await req.json()
    if (totalQuestions == null || correct == null) {
      return NextResponse.json({ error: 'Invalid payload' }, { status: 400 })
    }
    const attempt = await db.quizAttempt.create({
      data: {
        topicId: topicId ? Number(topicId) : null,
        totalQuestions: Number(totalQuestions),
        correct: Number(correct),
        timeTakenSec: Number(timeTakenSec) || 0,
      },
    })
    return NextResponse.json(attempt, { status: 201 })
  } catch (e) {
    console.error('quiz attempt error', e)
    return NextResponse.json({ error: 'Failed to save attempt' }, { status: 500 })
  }
}
