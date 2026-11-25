import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const notes = await db.note.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        question: {
          select: {
            id: true,
            question: true,
            topic: { select: { id: true, name: true, color: true } },
          },
        },
      },
    })
    return NextResponse.json(notes)
  } catch (e) {
    console.error('notes GET error', e)
    return NextResponse.json({ error: 'Failed to load notes' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const { questionId, content } = await req.json()
    if (!questionId || !content?.trim()) {
      return NextResponse.json({ error: 'questionId and content required' }, { status: 400 })
    }
    const note = await db.note.create({
      data: { questionId: Number(questionId), content: content.trim() },
      include: {
        question: {
          select: {
            id: true,
            question: true,
            topic: { select: { id: true, name: true, color: true } },
          },
        },
      },
    })
    return NextResponse.json(note, { status: 201 })
  } catch (e) {
    console.error('notes POST error', e)
    return NextResponse.json({ error: 'Failed to create note' }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const id = req.nextUrl.searchParams.get('id')
    if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 })
    await db.note.delete({ where: { id: Number(id) } })
    return NextResponse.json({ ok: true })
  } catch (e) {
    console.error('notes DELETE error', e)
    return NextResponse.json({ error: 'Failed to delete note' }, { status: 500 })
  }
}
