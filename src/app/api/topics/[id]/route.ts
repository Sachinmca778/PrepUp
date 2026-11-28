import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSessionUser } from '@/lib/auth'

export const dynamic = 'force-dynamic'

// Topic edits / deletes are admin-only so friends' accounts always see a
// stable shared library.
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser(req)
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    if (!user.isAdmin) {
      return NextResponse.json({ error: 'Only the library owner can edit topics' }, { status: 403 })
    }

    const { id } = await params
    const body = await req.json()
    const data: Record<string, unknown> = {}
    if (typeof body.name === 'string' && body.name.trim()) data.name = body.name.trim()
    if (typeof body.description === 'string') data.description = body.description.trim()
    if (typeof body.color === 'string') data.color = body.color
    if (typeof body.icon === 'string') data.icon = body.icon
    if (typeof body.category === 'string' && body.category.trim()) data.category = body.category.trim()

    const topic = await db.topic.update({ where: { id: Number(id) }, data })
    return NextResponse.json(topic)
  } catch (e) {
    console.error('topic PATCH error', e)
    return NextResponse.json({ error: 'Failed to update topic' }, { status: 500 })
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser(req)
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    if (!user.isAdmin) {
      return NextResponse.json({ error: 'Only the library owner can delete topics' }, { status: 403 })
    }

    const { id } = await params
    await db.topic.delete({ where: { id: Number(id) } })
    return NextResponse.json({ ok: true })
  } catch (e) {
    console.error('topic DELETE error', e)
    return NextResponse.json({ error: 'Failed to delete topic' }, { status: 500 })
  }
}
