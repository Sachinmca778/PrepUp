import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSessionUser } from '@/lib/auth'

export const dynamic = 'force-dynamic'

const questionInclude = {
  topic: { select: { id: true, name: true, color: true, icon: true, category: true } },
  notes: { orderBy: { createdAt: 'desc' as const } },
}

async function questionWithUserData(questionId: number, userId: number) {
  const q = await db.question.findUnique({
    where: { id: questionId },
    include: { ...questionInclude, notes: { where: { userId }, orderBy: { createdAt: 'desc' as const } } },
  })
  if (!q) return null
  const p = await db.progress.findUnique({
    where: { userId_questionId: { userId, questionId } },
  })
  return {
    ...q,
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
    starRating: p?.starRating ?? q.starRating ?? null,
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser(req)
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { id } = await params
    const questionId = Number(id)
    const body = await req.json()

    // --- personal star rating: any logged-in user, saved on THEIR progress row ---
    if ('starRating' in body && Object.keys(body).length === 1) {
      const sr = Number(body.starRating)
      const starRating = Number.isFinite(sr) && sr >= 1 && sr <= 5 ? Math.round(sr) : null

      const existing = await db.progress.findUnique({
        where: { userId_questionId: { userId: user.id, questionId } },
      })
      if (existing) {
        await db.progress.update({
          where: { userId_questionId: { userId: user.id, questionId } },
          data: { starRating },
        })
      } else {
        await db.progress.create({
          data: { userId: user.id, questionId, status: 'NEW', starRating },
        })
      }
      const merged = await questionWithUserData(questionId, user.id)
      if (!merged) return NextResponse.json({ error: 'Question not found' }, { status: 404 })
      return NextResponse.json(merged)
    }

    // --- content edits: admin (library owner) only ---
    if (!user.isAdmin) {
      return NextResponse.json(
        { error: 'Only the library owner can edit the shared question bank' },
        { status: 403 }
      )
    }

    const data: Record<string, unknown> = {}
    if (typeof body.question === 'string' && body.question.trim())
      data.question = body.question.trim()
    if (typeof body.answer === 'string' && body.answer.trim())
      data.answer = body.answer.trim()
    if ('explanation' in body) data.explanation = body.explanation?.trim() || null
    if ('explanationHi' in body) data.explanationHi = body.explanationHi?.trim() || null
    if ('answerHi' in body) data.answerHi = body.answerHi?.trim() || null
    if ('diagram' in body) data.diagram = body.diagram?.trim() || null
    if ('memoryHook' in body) data.memoryHook = body.memoryHook?.trim() || null
    if ('hint' in body) data.hint = body.hint?.trim() || null
    if ('tags' in body) data.tags = typeof body.tags === 'string' ? body.tags.trim() : ''
    if ('codeExample' in body) data.codeExample = body.codeExample?.trim() || null
    if (typeof body.difficulty === 'string') data.difficulty = body.difficulty
    if (body.topicId) data.topicId = Number(body.topicId)

    await db.question.update({ where: { id: questionId }, data })
    const merged = await questionWithUserData(questionId, user.id)
    if (!merged) return NextResponse.json({ error: 'Question not found' }, { status: 404 })
    return NextResponse.json(merged)
  } catch (e) {
    console.error('question PATCH error', e)
    return NextResponse.json({ error: 'Failed to update question' }, { status: 500 })
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser(req)
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    if (!user.isAdmin) {
      return NextResponse.json(
        { error: 'Only the library owner can delete shared questions' },
        { status: 403 }
      )
    }

    const { id } = await params
    await db.question.delete({ where: { id: Number(id) } })
    return NextResponse.json({ ok: true })
  } catch (e) {
    console.error('question DELETE error', e)
    return NextResponse.json({ error: 'Failed to delete question' }, { status: 500 })
  }
}
