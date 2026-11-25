import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  try {
    const { questionId, status } = await req.json()

    if (!questionId || !['LEARNED', 'REVISE', 'BOOKMARK', 'CLEAR'].includes(status)) {
      return NextResponse.json({ error: 'Invalid payload' }, { status: 400 })
    }

    if (status === 'CLEAR') {
      await db.progress.deleteMany({ where: { questionId: Number(questionId) } })
      return NextResponse.json({ ok: true, status: null })
    }

    const existing = await db.progress.findUnique({
      where: { questionId: Number(questionId) },
    })

    if (existing) {
      const updated = await db.progress.update({
        where: { questionId: Number(questionId) },
        data: {
          status,
          lastReviewedAt: new Date(),
          revisionCount: { increment: 1 },
        },
      })
      return NextResponse.json({ ok: true, status: updated.status })
    }

    const created = await db.progress.create({
      data: { questionId: Number(questionId), status },
    })
    return NextResponse.json({ ok: true, status: created.status })
  } catch (e) {
    console.error('progress error', e)
    return NextResponse.json({ error: 'Failed to update progress' }, { status: 500 })
  }
}
