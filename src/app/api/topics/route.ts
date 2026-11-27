import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const now = new Date()
    const topics = await db.topic.findMany({
      orderBy: [{ order: 'asc' }, { id: 'asc' }],
      include: {
        questions: {
          include: { progress: { select: { status: true, nextReviewAt: true } } },
        },
        _count: { select: { mcqQuestions: true } },
      },
    })

    const result = topics.map((t) => {
      let learned = 0
      let revise = 0
      let due = 0
      for (const q of t.questions) {
        if (q.progress?.status === 'LEARNED') learned++
        if (q.progress?.status === 'REVISE') revise++
        if (q.progress?.nextReviewAt && q.progress.nextReviewAt <= now) due++
      }
      return {
        id: t.id,
        name: t.name,
        description: t.description,
        color: t.color,
        icon: t.icon,
        order: t.order,
        category: t.category,
        totalQuestions: t.questions.length,
        mcqCount: t._count.mcqQuestions,
        learned,
        revise,
        due,
      }
    })

    return NextResponse.json(result)
  } catch (e) {
    console.error('topics GET error', e)
    return NextResponse.json({ error: 'Failed to load topics' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const name = body.name?.trim()
    if (!name) return NextResponse.json({ error: 'Topic name is required' }, { status: 400 })

    const last = await db.topic.findFirst({ orderBy: { order: 'desc' } })
    const topic = await db.topic.create({
      data: {
        name,
        description: body.description?.trim() || '',
        color: body.color || 'emerald',
        icon: body.icon || 'book',
        order: (last?.order ?? 0) + 1,
        category: body.category?.trim() || 'General',
      },
    })
    return NextResponse.json(topic, { status: 201 })
  } catch (e) {
    console.error('topics POST error', e)
    return NextResponse.json({ error: 'Failed to create topic' }, { status: 500 })
  }
}
