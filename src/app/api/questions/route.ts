import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export const dynamic = 'force-dynamic'

const questionInclude = {
  topic: { select: { id: true, name: true, color: true, icon: true, category: true } },
  progress: true,
  notes: { orderBy: { createdAt: 'desc' as const } },
}

export async function GET() {
  try {
    const questions = await db.question.findMany({
      orderBy: { id: 'asc' },
      include: questionInclude,
    })
    return NextResponse.json(questions)
  } catch (e) {
    console.error('questions GET error', e)
    return NextResponse.json({ error: 'Failed to load questions' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { question, answer, explanation, explanationHi, answerHi, diagram, memoryHook, hint, tags, codeExample, difficulty, topicId } = body

    if (!question?.trim() || !answer?.trim() || !topicId) {
      return NextResponse.json(
        { error: 'Topic, question and answer are required' },
        { status: 400 }
      )
    }

    const topic = await db.topic.findUnique({ where: { id: Number(topicId) } })
    if (!topic) return NextResponse.json({ error: 'Topic not found' }, { status: 404 })

    const created = await db.question.create({
      data: {
        topicId: Number(topicId),
        question: question.trim(),
        answer: answer.trim(),
        explanation: explanation?.trim() || null,
        explanationHi: explanationHi?.trim() || null,
        answerHi: answerHi?.trim() || null,
        diagram: diagram?.trim() || null,
        memoryHook: memoryHook?.trim() || null,
        hint: hint?.trim() || null,
        tags: typeof tags === 'string' ? tags.trim() : '',
        codeExample: codeExample?.trim() || null,
        difficulty: difficulty || 'MEDIUM',
      },
      include: questionInclude,
    })

    return NextResponse.json(created, { status: 201 })
  } catch (e) {
    console.error('questions POST error', e)
    return NextResponse.json({ error: 'Failed to create question' }, { status: 500 })
  }
}
