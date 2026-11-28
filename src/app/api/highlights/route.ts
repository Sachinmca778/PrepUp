import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSessionUser } from '@/lib/auth'

export const dynamic = 'force-dynamic'

const HL_SELECT = {
  id: true,
  questionId: true,
  field: true,
  text: true,
  color: true,
  createdAt: true,
} as const

// GET /api/highlights                -> my highlights (with question + topic info)
// GET /api/highlights?questionId=1   -> my highlights for one question
export async function GET(req: NextRequest) {
  try {
    const user = await getSessionUser(req)
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const questionId = Number(req.nextUrl.searchParams.get('questionId'))

    if (questionId) {
      const list = await db.highlight.findMany({
        where: { userId: user.id, questionId },
        select: HL_SELECT,
        orderBy: { createdAt: 'asc' },
      })
      return NextResponse.json(list)
    }

    const list = await db.highlight.findMany({
      where: { userId: user.id },
      select: { ...HL_SELECT, question: { select: { question: true, topic: { select: { id: true, name: true, color: true } } } } },
      orderBy: { createdAt: 'desc' },
    })
    return NextResponse.json(list)
  } catch (e) {
    console.error('highlights GET error', e)
    return NextResponse.json([], { status: 200 })
  }
}

// POST { questionId, field, text, color }
export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser(req)
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await req.json()
    const questionId = Number(body.questionId)
    const text = typeof body.text === 'string' ? body.text.trim().slice(0, 600) : ''
    if (!questionId || !text) {
      return NextResponse.json({ error: 'questionId and text required' }, { status: 400 })
    }
    const field = typeof body.field === 'string' ? body.field.slice(0, 40) : 'answer'
    const color = ['yellow', 'green', 'blue', 'pink'].includes(body.color) ? body.color : 'yellow'

    const exists = await db.highlight.findFirst({ where: { userId: user.id, questionId, text } })
    if (exists) {
      const updated = await db.highlight.update({ where: { id: exists.id }, data: { color, field } })
      return NextResponse.json({ ...updated, duplicate: true })
    }

    const created = await db.highlight.create({
      data: { userId: user.id, questionId, field, text, color },
    })
    return NextResponse.json(created)
  } catch (e) {
    console.error('highlights POST error', e)
    return NextResponse.json({ error: 'Failed to save highlight' }, { status: 500 })
  }
}

// PATCH { id, color }
export async function PATCH(req: NextRequest) {
  try {
    const user = await getSessionUser(req)
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await req.json()
    const id = Number(body.id)
    if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 })
    const existing = await db.highlight.findFirst({ where: { id, userId: user.id } })
    if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    const color = ['yellow', 'green', 'blue', 'pink'].includes(body.color) ? body.color : 'yellow'
    const updated = await db.highlight.update({ where: { id }, data: { color } })
    return NextResponse.json(updated)
  } catch (e) {
    console.error('highlights PATCH error', e)
    return NextResponse.json({ error: 'Failed to update highlight' }, { status: 500 })
  }
}

// DELETE /api/highlights?id=1   or  ?questionId=1 (all my highlights for a question)
export async function DELETE(req: NextRequest) {
  try {
    const user = await getSessionUser(req)
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const id = Number(req.nextUrl.searchParams.get('id'))
    const questionId = Number(req.nextUrl.searchParams.get('questionId'))
    if (id) {
      const existing = await db.highlight.findFirst({ where: { id, userId: user.id } })
      if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })
      await db.highlight.delete({ where: { id } })
      return NextResponse.json({ ok: true })
    }
    if (questionId) {
      await db.highlight.deleteMany({ where: { userId: user.id, questionId } })
      return NextResponse.json({ ok: true })
    }
    return NextResponse.json({ error: 'id or questionId required' }, { status: 400 })
  } catch (e) {
    console.error('highlights DELETE error', e)
    return NextResponse.json({ error: 'Failed to delete highlight' }, { status: 500 })
  }
}
