import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSessionUser } from '@/lib/auth'

export const dynamic = 'force-dynamic'

const CONFIDENCE_DAYS: Record<string, number> = {
  EASY: 7,
  MEDIUM: 3,
  HARD: 1,
}

// POST — set / clear the current user's status for a question
export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser(req)
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { questionId, status, confidence } = await req.json()

    if (!questionId || !['LEARNED', 'REVISE', 'BOOKMARK', 'CLEAR'].includes(status)) {
      return NextResponse.json({ error: 'Invalid payload' }, { status: 400 })
    }

    if (status === 'CLEAR') {
      await db.progress.deleteMany({ where: { userId: user.id, questionId: Number(questionId) } })
      return NextResponse.json({ ok: true, status: null })
    }

    const existing = await db.progress.findUnique({
      where: { userId_questionId: { userId: user.id, questionId: Number(questionId) } },
    })

    const now = new Date()
    const days = typeof confidence === 'string' ? CONFIDENCE_DAYS[confidence.toUpperCase()] : undefined
    const nextReviewAt = days ? new Date(now.getTime() + days * 24 * 60 * 60 * 1000) : undefined

    if (existing) {
      const updated = await db.progress.update({
        where: { userId_questionId: { userId: user.id, questionId: Number(questionId) } },
        data: {
          status,
          lastReviewedAt: now,
          revisionCount: { increment: 1 },
          ...(nextReviewAt ? { nextReviewAt } : {}),
        },
      })
      return NextResponse.json({
        ok: true,
        status: updated.status,
        lastReviewedAt: updated.lastReviewedAt,
        nextReviewAt: updated.nextReviewAt,
      })
    }

    const created = await db.progress.create({
      data: {
        userId: user.id,
        questionId: Number(questionId),
        status,
        lastReviewedAt: now,
        ...(nextReviewAt ? { nextReviewAt } : {}),
      },
    })
    return NextResponse.json({
      ok: true,
      status: created.status,
      lastReviewedAt: created.lastReviewedAt,
      nextReviewAt: created.nextReviewAt,
    })
  } catch (e) {
    console.error('progress error', e)
    return NextResponse.json({ error: 'Failed to update progress' }, { status: 500 })
  }
}
