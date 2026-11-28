import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSessionUser } from '@/lib/auth'

export const dynamic = 'force-dynamic'

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const STATUSES = new Set(['PENDING', 'DONE', 'SKIPPED'])

/**
 * GET  ?month=YYYY-MM  → calendar data for the month:
 *   items (with topics), per-day study seconds (from StudySession),
 *   per-day plan counts, day reviews.
 * POST { date, title, topicId?, targetCount?, notes? }            → add plan item
 * PATCH { id, status?, title?, targetCount?, doneCount?, notes? } → update item
 * DELETE ?id=                                                      → remove item
 */
export async function GET(req: NextRequest) {
  try {
    const user = await getSessionUser(req)
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const url = new URL(req.url)
    const monthParam = url.searchParams.get('month')
    let month = new Date()
    if (monthParam && /^\d{4}-\d{2}$/.test(monthParam)) {
      const [y, m] = monthParam.split('-').map(Number)
      month = new Date(y, m - 1, 1)
    }
    const y = month.getFullYear()
    const m = month.getMonth()
    const monthStr = `${y}-${String(m + 1).padStart(2, '0')}`
    const first = `${monthStr}-01`
    const lastDay = new Date(y, m + 1, 0).getDate()
    const last = `${monthStr}-${String(lastDay).padStart(2, '0')}`

    const [items, sessions, reviews] = await Promise.all([
      db.planItem.findMany({
        where: { userId: user.id, date: { gte: first, lte: last } },
        include: { topic: { select: { id: true, name: true, color: true, icon: true } } },
        orderBy: [{ date: 'asc' }, { position: 'asc' }, { id: 'asc' }],
      }),
      db.studySession.findMany({
        where: { userId: user.id, date: { gte: first, lte: last } },
        select: { date: true, durationSec: true, source: true, topicId: true },
      }),
      db.dayReview.findMany({
        where: { userId: user.id, date: { gte: first, lte: last } },
      }),
    ])

    // per-day aggregates
    const days: Record<
      string,
      { studySec: number; sources: string[]; topicIds: number[]; total: number; done: number; skipped: number }
    > = {}
    for (const s of sessions) {
      if (!days[s.date]) days[s.date] = { studySec: 0, sources: [], topicIds: [], total: 0, done: 0, skipped: 0 }
      const dur = Math.max(0, s.durationSec || 0)
      if (dur <= 0) continue
      days[s.date].studySec += dur
      if (!days[s.date].sources.includes(s.source)) days[s.date].sources.push(s.source)
      if (s.topicId && !days[s.date].topicIds.includes(s.topicId)) days[s.date].topicIds.push(s.topicId)
    }
    for (const it of items) {
      if (!days[it.date]) days[it.date] = { studySec: 0, sources: [], topicIds: [], total: 0, done: 0, skipped: 0 }
      days[it.date].total++
      if (it.status === 'DONE') days[it.date].done++
      if (it.status === 'SKIPPED') days[it.date].skipped++
    }

    return NextResponse.json({ month: monthStr, items, days, reviews })
  } catch (e) {
    console.error('planner GET error', e)
    return NextResponse.json({ error: 'Failed to load planner' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser(req)
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await req.json().catch(() => null)
    const date = typeof body?.date === 'string' && DATE_RE.test(body.date) ? body.date : null
    const title = typeof body?.title === 'string' ? body.title.trim().slice(0, 200) : ''
    if (!date || !title) {
      return NextResponse.json({ error: 'date and title required' }, { status: 400 })
    }

    let topicId = Number(body?.topicId)
    if (!Number.isInteger(topicId) || topicId <= 0) topicId = -1
    if (topicId > 0) {
      const t = await db.topic.findUnique({ where: { id: topicId }, select: { id: true } })
      if (!t) topicId = -1
    }
    const targetCount = Math.max(0, Math.min(500, Math.floor(Number(body?.targetCount) || 0)))
    const notes = typeof body?.notes === 'string' ? body.notes.slice(0, 500) : ''

    const last = await db.planItem.findFirst({
      where: { userId: user.id, date },
      orderBy: { position: 'desc' },
      select: { position: true },
    })

    const item = await db.planItem.create({
      data: {
        userId: user.id,
        date,
        title,
        topicId: topicId > 0 ? topicId : null,
        targetCount,
        notes,
        position: (last?.position ?? 0) + 1,
      },
      include: { topic: { select: { id: true, name: true, color: true, icon: true } } },
    })
    return NextResponse.json(item, { status: 201 })
  } catch (e) {
    console.error('planner POST error', e)
    return NextResponse.json({ error: 'Failed to create plan item' }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const user = await getSessionUser(req)
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await req.json().catch(() => null)
    const id = Number(body?.id)
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ error: 'id required' }, { status: 400 })
    }
    const existing = await db.planItem.findFirst({ where: { id, userId: user.id } })
    if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })

    const data: Record<string, unknown> = {}
    if (typeof body.status === 'string' && STATUSES.has(body.status)) {
      data.status = body.status
      data.completedAt = body.status === 'DONE' ? new Date() : null
    }
    if (typeof body.title === 'string' && body.title.trim()) data.title = body.title.trim().slice(0, 200)
    if (body.targetCount !== undefined) {
      data.targetCount = Math.max(0, Math.min(500, Math.floor(Number(body.targetCount) || 0)))
    }
    if (body.doneCount !== undefined) {
      data.doneCount = Math.max(0, Math.min(500, Math.floor(Number(body.doneCount) || 0)))
    }
    if (typeof body.notes === 'string') data.notes = body.notes.slice(0, 500)

    const item = await db.planItem.update({
      where: { id },
      data,
      include: { topic: { select: { id: true, name: true, color: true, icon: true } } },
    })
    return NextResponse.json(item)
  } catch (e) {
    console.error('planner PATCH error', e)
    return NextResponse.json({ error: 'Failed to update plan item' }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const user = await getSessionUser(req)
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const id = Number(new URL(req.url).searchParams.get('id'))
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ error: 'id required' }, { status: 400 })
    }
    const existing = await db.planItem.findFirst({ where: { id, userId: user.id } })
    if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    await db.planItem.delete({ where: { id } })
    return NextResponse.json({ ok: true })
  } catch (e) {
    console.error('planner DELETE error', e)
    return NextResponse.json({ error: 'Failed to delete plan item' }, { status: 500 })
  }
}
