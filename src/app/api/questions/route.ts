import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams
    const topicSlug = sp.get('topic')
    const difficulty = sp.get('difficulty')
    const search = sp.get('search')?.trim()
    const status = sp.get('status')

    const where: Record<string, unknown> = {}
    if (topicSlug && topicSlug !== 'all') where.topic = { slug: topicSlug }
    if (difficulty && difficulty !== 'all') where.difficulty = difficulty
    if (search)
      where.OR = [
        { question: { contains: search } },
        { answer: { contains: search } },
        { hinglish: { contains: search } },
      ]

    let questions = await db.question.findMany({
      where,
      orderBy: { id: 'asc' },
      include: {
        topic: { select: { name: true, slug: true, color: true } },
        progress: true,
        notes: { orderBy: { createdAt: 'desc' } },
      },
    })

    if (status && status !== 'all') {
      questions = questions.filter((q) => q.progress?.status === status)
    }

    return NextResponse.json(questions)
  } catch (e) {
    console.error('questions GET error', e)
    return NextResponse.json({ error: 'Failed to load questions' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { question, answer, hinglish, codeExample, difficulty, topicId } = body

    if (!question?.trim() || !answer?.trim() || !topicId) {
      return NextResponse.json(
        { error: 'Question, answer and topic are required' },
        { status: 400 }
      )
    }

    const topic = await db.topic.findUnique({ where: { id: Number(topicId) } })
    if (!topic) return NextResponse.json({ error: 'Topic not found' }, { status: 404 })

    const created = await db.question.create({
      data: {
        question: question.trim(),
        answer: answer.trim(),
        hinglish: hinglish?.trim() || null,
        codeExample: codeExample?.trim() || null,
        difficulty: difficulty || 'EASY',
        topicId: Number(topicId),
        isCustom: true,
      },
      include: { topic: { select: { name: true, slug: true, color: true } } },
    })

    return NextResponse.json(created, { status: 201 })
  } catch (e) {
    console.error('questions POST error', e)
    return NextResponse.json({ error: 'Failed to create question' }, { status: 500 })
  }
}
