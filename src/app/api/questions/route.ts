import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSessionUser } from '@/lib/auth'
import { gzipTextResponse } from '@/lib/gzip-response'

export const dynamic = 'force-dynamic'

const questionInclude = {
  topic: { select: { id: true, name: true, color: true, icon: true, category: true } },
}

export async function GET(req: NextRequest) {
  try {
    const user = await getSessionUser(req)
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const sp = req.nextUrl.searchParams
    // Chunked / Progressive mode: /api/questions?after=<lastId>&limit=<n>
    // If no limit is specified, defaults to 100 for instant response.
    // If ?all=true is specified, returns all.
    const isAll = sp.get('all') === 'true'
    const limit = isAll
      ? undefined
      : Math.min(1000, Math.max(1, parseInt(sp.get('limit') ?? '100', 10) || 100))
    const after = Math.max(0, parseInt(sp.get('after') ?? '0', 10) || 0)

    const [questions, progressRows, noteRows] = await Promise.all([
      db.question.findMany({
        where: after > 0 ? { id: { gt: after } } : undefined,
        orderBy: { id: 'asc' },
        take: limit,
        include: questionInclude,
      }),
      db.progress.findMany({
        where: { userId: user.id },
      }),
      db.note.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: 'desc' },
      }),
    ])

    const progressByQ = new Map(progressRows.map((p) => [p.questionId, p]))
    const notesByQ = new Map<number, typeof noteRows>()
    for (const n of noteRows) {
      const list = notesByQ.get(n.questionId)
      if (list) list.push(n)
      else notesByQ.set(n.questionId, [n])
    }

    const merged = questions.map((q) => {
      const p = progressByQ.get(q.id)
      return {
        ...q,
        notes: notesByQ.get(q.id) ?? [],
        progress: p
          ? {
              status: p.status,
              box: p.box,
              nextReviewAt: p.nextReviewAt,
              lastReviewedAt: p.lastReviewedAt,
              revisionCount: p.revisionCount,
              correctCount: p.correctCount,
              wrongCount: p.wrongCount,
            }
          : null,
        // personal star rating lives on the user's Progress row now
        starRating: p?.starRating ?? q.starRating ?? null,
      }
    })
    return gzipTextResponse(
      req,
      JSON.stringify({ questions: merged }),
      'application/json; charset=utf-8'
    )
  } catch (e) {
    console.error('questions GET error', e)
    return NextResponse.json({ error: 'Failed to load questions' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser(req)
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    if (!user.isAdmin) {
      return NextResponse.json({ error: 'Only the library owner can add questions' }, { status: 403 })
    }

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

    return NextResponse.json({ ...created, progress: null }, { status: 201 })
  } catch (e) {
    console.error('questions POST error', e)
    return NextResponse.json({ error: 'Failed to create question' }, { status: 500 })
  }
}
