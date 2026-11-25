import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export const dynamic = 'force-dynamic'

// GET — export everything as JSON backup
export async function GET() {
  try {
    const topics = await db.topic.findMany({
      orderBy: [{ order: 'asc' }, { id: 'asc' }],
      include: {
        questions: {
          orderBy: { id: 'asc' },
          include: { progress: true, notes: { orderBy: { id: 'asc' } } },
        },
      },
    })
    return NextResponse.json({
      app: 'PrepUp',
      version: 1,
      exportedAt: new Date().toISOString(),
      topics,
    })
  } catch (e) {
    console.error('export error', e)
    return NextResponse.json({ error: 'Export failed' }, { status: 500 })
  }
}

// POST — import a backup (replaces current data)
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    if (!Array.isArray(body?.topics)) {
      return NextResponse.json({ error: 'Invalid backup file' }, { status: 400 })
    }

    // wipe current data
    await db.note.deleteMany()
    await db.progress.deleteMany()
    await db.quizAttempt.deleteMany()
    await db.question.deleteMany()
    await db.topic.deleteMany()

    let questionCount = 0
    for (const t of body.topics) {
      if (typeof t.name !== 'string' || !Array.isArray(t.questions)) continue
      const topic = await db.topic.create({
        data: {
          name: t.name,
          description: t.description ?? '',
          color: t.color ?? 'emerald',
          icon: t.icon ?? 'book',
          order: t.order ?? 0,
        },
      })
      for (const q of t.questions) {
        if (typeof q.question !== 'string' || typeof q.answer !== 'string') continue
        const created = await db.question.create({
          data: {
            topicId: topic.id,
            question: q.question,
            answer: q.answer,
            explanation: q.explanation ?? null,
            explanationHi: q.explanationHi ?? null,
            answerHi: q.answerHi ?? null,
            diagram: q.diagram ?? null,
            memoryHook: q.memoryHook ?? null,
            codeExample: q.codeExample ?? null,
            difficulty: q.difficulty ?? 'MEDIUM',
          },
        })
        questionCount++

        if (q.progress && typeof q.progress === 'object') {
          const p = q.progress
          await db.progress.create({
            data: {
              questionId: created.id,
              status: p.status ?? 'NEW',
              box: p.box ?? 0,
              nextReviewAt: p.nextReviewAt ? new Date(p.nextReviewAt) : null,
              lastReviewedAt: p.lastReviewedAt ? new Date(p.lastReviewedAt) : null,
              revisionCount: p.revisionCount ?? 0,
              correctCount: p.correctCount ?? 0,
              wrongCount: p.wrongCount ?? 0,
            },
          })
        }
        if (Array.isArray(q.notes)) {
          for (const n of q.notes) {
            if (typeof n.content === 'string' && n.content.trim()) {
              await db.note.create({
                data: { questionId: created.id, content: n.content },
              })
            }
          }
        }
      }
    }

    return NextResponse.json({
      ok: true,
      topics: body.topics.length,
      questions: questionCount,
    })
  } catch (e) {
    console.error('import error', e)
    return NextResponse.json({ error: 'Import failed' }, { status: 500 })
  }
}

// DELETE — reset everything (keeps dailyGoal setting)
export async function DELETE() {
  try {
    await db.note.deleteMany()
    await db.progress.deleteMany()
    await db.quizAttempt.deleteMany()
    await db.question.deleteMany()
    await db.topic.deleteMany()
    await db.studyLog.deleteMany()
    return NextResponse.json({ ok: true })
  } catch (e) {
    console.error('reset error', e)
    return NextResponse.json({ error: 'Reset failed' }, { status: 500 })
  }
}
