import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export const dynamic = 'force-dynamic'

const questionInclude = {
  topic: { select: { id: true, name: true, color: true, icon: true, category: true } },
  progress: true,
  notes: { orderBy: { createdAt: 'desc' as const } },
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await req.json()
    const data: Record<string, unknown> = {}
    if (typeof body.question === 'string' && body.question.trim())
      data.question = body.question.trim()
    if (typeof body.answer === 'string' && body.answer.trim())
      data.answer = body.answer.trim()
    if ('explanation' in body) data.explanation = body.explanation?.trim() || null
    if ('explanationHi' in body) data.explanationHi = body.explanationHi?.trim() || null
    if ('answerHi' in body) data.answerHi = body.answerHi?.trim() || null
    if ('diagram' in body) data.diagram = body.diagram?.trim() || null
    if ('memoryHook' in body) data.memoryHook = body.memoryHook?.trim() || null
    if ('hint' in body) data.hint = body.hint?.trim() || null
    if ('tags' in body) data.tags = typeof body.tags === 'string' ? body.tags.trim() : ''
    if ('codeExample' in body) data.codeExample = body.codeExample?.trim() || null
    if (typeof body.difficulty === 'string') data.difficulty = body.difficulty
    if (body.topicId) data.topicId = Number(body.topicId)
    if ('starRating' in body) {
      const sr = Number(body.starRating)
      data.starRating = Number.isFinite(sr) && sr >= 1 && sr <= 5 ? Math.round(sr) : null
    }

    const updated = await db.question.update({
      where: { id: Number(id) },
      data,
      include: questionInclude,
    })
    return NextResponse.json(updated)
  } catch (e) {
    console.error('question PATCH error', e)
    return NextResponse.json({ error: 'Failed to update question' }, { status: 500 })
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    await db.question.delete({ where: { id: Number(id) } })
    return NextResponse.json({ ok: true })
  } catch (e) {
    console.error('question DELETE error', e)
    return NextResponse.json({ error: 'Failed to delete question' }, { status: 500 })
  }
}
