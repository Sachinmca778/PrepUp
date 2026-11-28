import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSessionUser } from '@/lib/auth'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  try {
    const user = await getSessionUser(req)
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const now = new Date()
    const topics = await db.topic.findMany({
      orderBy: [{ order: 'asc' }, { id: 'asc' }],
      include: {
        _count: { select: { questions: true, mcqQuestions: true } },
      },
    })

    // my progress rows grouped per topic
    const myProgress = await db.progress.findMany({
      where: { userId: user.id },
      select: { status: true, nextReviewAt: true, question: { select: { topicId: true } } },
    })
    const perTopic = new Map<number, { learned: number; revise: number; due: number }>()
    for (const p of myProgress) {
      const agg = perTopic.get(p.question.topicId) ?? { learned: 0, revise: 0, due: 0 }
      if (p.status === 'LEARNED') agg.learned++
      if (p.status === 'REVISE') agg.revise++
      if (p.nextReviewAt && p.nextReviewAt <= now) agg.due++
      perTopic.set(p.question.topicId, agg)
    }

    const result = topics.map((t) => {
      const agg = perTopic.get(t.id) ?? { learned: 0, revise: 0, due: 0 }
      return {
        id: t.id,
        name: t.name,
        description: t.description,
        color: t.color,
        icon: t.icon,
        order: t.order,
        category: t.category,
        totalQuestions: t._count.questions,
        mcqCount: t._count.mcqQuestions,
        learned: agg.learned,
        revise: agg.revise,
        due: agg.due,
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
    const user = await getSessionUser(req)
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    if (!user.isAdmin) {
      return NextResponse.json({ error: 'Only the library owner can create topics' }, { status: 403 })
    }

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
