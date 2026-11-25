import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export const dynamic = 'force-dynamic'

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const question = await db.question.findUnique({ where: { id: Number(id) } })
    if (!question)
      return NextResponse.json({ error: 'Question not found' }, { status: 404 })
    if (!question.isCustom)
      return NextResponse.json(
        { error: 'Only custom questions can be deleted' },
        { status: 403 }
      )
    await db.question.delete({ where: { id: Number(id) } })
    return NextResponse.json({ ok: true })
  } catch (e) {
    console.error('question delete error', e)
    return NextResponse.json({ error: 'Failed to delete' }, { status: 500 })
  }
}
