import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const topics = await db.topic.findMany({
      orderBy: { order: 'asc' },
      include: {
        _count: { select: { questions: true } },
      },
    })

    const topicsWithProgress = await Promise.all(
      topics.map(async (t) => {
        const learned = await db.progress.count({
          where: {
            status: 'LEARNED',
            question: { topicId: t.id },
          },
        })
        return {
          id: t.id,
          slug: t.slug,
          name: t.name,
          description: t.description,
          icon: t.icon,
          color: t.color,
          roadmapStep: t.roadmapStep,
          totalQuestions: t._count.questions,
          learned,
        }
      })
    )

    return NextResponse.json(topicsWithProgress)
  } catch (e) {
    console.error('topics error', e)
    return NextResponse.json({ error: 'Failed to load topics' }, { status: 500 })
  }
}
