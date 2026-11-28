import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSessionUser } from '@/lib/auth'

export const dynamic = 'force-dynamic'

// GET — export backup: shared library + MY progress/notes (per account)
export async function GET(req: NextRequest) {
  try {
    const user = await getSessionUser(req)
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const topics = await db.topic.findMany({
      orderBy: [{ order: 'asc' }, { id: 'asc' }],
      include: { questions: { orderBy: { id: 'asc' } } },
    })
    const myProgress = await db.progress.findMany({ where: { userId: user.id } })
    const progressByQ = new Map(myProgress.map((p) => [p.questionId, p]))
    const myNotes = await db.note.findMany({ where: { userId: user.id } })
    const notesByQ = new Map<number, typeof myNotes>()
    for (const n of myNotes) {
      const list = notesByQ.get(n.questionId) ?? []
      list.push(n)
      notesByQ.set(n.questionId, list)
    }

    return NextResponse.json({
      app: 'PrepUp',
      version: 1,
      exportedAt: new Date().toISOString(),
      account: { name: user.name, email: user.email },
      topics: topics.map((t) => ({
        ...t,
        questions: t.questions.map((q) => ({
          ...q,
          progress: progressByQ.get(q.id) ?? null,
          notes: notesByQ.get(q.id) ?? [],
        })),
      })),
    })
  } catch (e) {
    console.error('export error', e)
    return NextResponse.json({ error: 'Export failed' }, { status: 500 })
  }
}

// POST — import a backup (replaces library content) — admin only
export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser(req)
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    if (!user.isAdmin) {
      return NextResponse.json({ error: 'Only the library owner can import a backup' }, { status: 403 })
    }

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
          category: t.category ?? 'General',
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
              userId: user.id,
              questionId: created.id,
              status: p.status ?? 'NEW',
              box: p.box ?? 0,
              nextReviewAt: p.nextReviewAt ? new Date(p.nextReviewAt) : null,
              lastReviewedAt: p.lastReviewedAt ? new Date(p.lastReviewedAt) : null,
              revisionCount: p.revisionCount ?? 0,
              correctCount: p.correctCount ?? 0,
              wrongCount: p.wrongCount ?? 0,
              starRating: p.starRating ?? null,
            },
          })
        }
        if (Array.isArray(q.notes)) {
          for (const n of q.notes) {
            if (typeof n.content === 'string' && n.content.trim()) {
              await db.note.create({
                data: { userId: user.id, questionId: created.id, content: n.content },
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

// DELETE — reset. Everyone can reset their OWN learning data; only the
// library owner can also wipe the shared content.
export async function DELETE(req: NextRequest) {
  try {
    const user = await getSessionUser(req)
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    // personal learning data (progress, notes, highlights, reviews, scores, streaks)
    await db.note.deleteMany({ where: { userId: user.id } })
    await db.progress.deleteMany({ where: { userId: user.id } })
    await db.reviewLog.deleteMany({ where: { userId: user.id } })
    await db.quizAttempt.deleteMany({ where: { userId: user.id } })
    await db.gameResult.deleteMany({ where: { userId: user.id } })
    await db.studyLog.deleteMany({ where: { userId: user.id } })
    await db.highlight.deleteMany({ where: { userId: user.id } })

    if (user.isAdmin) {
      await db.question.deleteMany()
      await db.topic.deleteMany()
    }

    return NextResponse.json({ ok: true })
  } catch (e) {
    console.error('reset error', e)
    return NextResponse.json({ error: 'Reset failed' }, { status: 500 })
  }
}
