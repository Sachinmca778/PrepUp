import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSessionUser } from '@/lib/auth'

export const dynamic = 'force-dynamic'

const noteInclude = {
  question: {
    select: {
      id: true,
      question: true,
      topic: { select: { id: true, name: true, color: true } },
    },
  },
}

export async function GET(req: NextRequest) {
  try {
    const user = await getSessionUser(req)
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const notes = await db.note.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
      include: noteInclude,
    })
    return NextResponse.json(notes)
  } catch (e) {
    console.error('notes GET error', e)
    return NextResponse.json({ error: 'Failed to load notes' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser(req)
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { questionId, content } = await req.json()
    if (!questionId || !content?.trim()) {
      return NextResponse.json({ error: 'questionId and content required' }, { status: 400 })
    }
    const note = await db.note.create({
      data: { userId: user.id, questionId: Number(questionId), content: content.trim() },
      include: noteInclude,
    })
    return NextResponse.json(note, { status: 201 })
  } catch (e) {
    console.error('notes POST error', e)
    return NextResponse.json({ error: 'Failed to create note' }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const user = await getSessionUser(req)
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const id = req.nextUrl.searchParams.get('id')
    if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 })
    const existing = await db.note.findFirst({ where: { id: Number(id), userId: user.id } })
    if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    await db.note.delete({ where: { id: Number(id) } })
    return NextResponse.json({ ok: true })
  } catch (e) {
    console.error('notes DELETE error', e)
    return NextResponse.json({ error: 'Failed to delete note' }, { status: 500 })
  }
}
