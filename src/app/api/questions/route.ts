import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { gzipTextResponse } from '@/lib/gzip-response'

export const dynamic = 'force-dynamic'

const questionInclude = {
  topic: { select: { id: true, name: true, color: true, icon: true, category: true } },
  progress: true,
  notes: { orderBy: { createdAt: 'desc' as const } },
}

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams
    // Chunked mode: /api/questions?after=<lastId>&limit=<n>
    // Returns { questions: [...] } with id > after, ordered by id asc.
    // The bank is now 1000+ cards (~3.8 MB raw JSON); a single response that
    // big (even gzipped > 1 MiB) gets killed by preview proxies, so the client
    // pulls it in ~250-card chunks (~250 KB gzipped each).
    if (sp.has('limit')) {
      const limit = Math.min(1000, Math.max(1, parseInt(sp.get('limit') ?? '250', 10) || 250))
      const after = Math.max(0, parseInt(sp.get('after') ?? '0', 10) || 0)
      const questions = await db.question.findMany({
        where: after > 0 ? { id: { gt: after } } : undefined,
        orderBy: { id: 'asc' },
        take: limit,
        include: questionInclude,
      })
      return gzipTextResponse(
        req,
        JSON.stringify({ questions }),
        'application/json; charset=utf-8'
      )
    }
    const questions = await db.question.findMany({
      orderBy: { id: 'asc' },
      include: questionInclude,
    })
    // Gzipped: the question bank compresses to well under 1 MB so it passes
    // through reverse proxies / preview tunnels without choking them.
    return gzipTextResponse(
      req,
      JSON.stringify(questions),
      'application/json; charset=utf-8'
    )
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
