import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSessionUser } from '@/lib/auth'
import { istDateString, istDateStringOffset } from '@/lib/ist-date'

export const dynamic = 'force-dynamic'

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const STATUSES = new Set(['PENDING', 'DONE', 'SKIPPED'])

// Throttle automatic unplanned-activity sync to at most once every 3 minutes per user
const lastAutoSyncAt = new Map<number, number>()
const AUTO_SYNC_TTL_MS = 3 * 60 * 1000

/**
 * Auto-detect and sync activity (questions read, SQL solved) into completed UNPLANNED plan items.
 * Even if user never created a plan, their work is credited as completed extra/unplanned items.
 */
async function syncUnplannedActivity(userId: number, dateStr: string) {
  try {
    const startOfDay = new Date(`${dateStr}T00:00:00+05:30`)
    const endOfDay = new Date(`${dateStr}T23:59:59.999+05:30`)

    const existingItems = await db.planItem.findMany({
      where: { userId, date: dateStr },
    })
    const plannedTopicIds = new Set(
      existingItems.filter((i) => i.topicId !== null && i.kind !== 'UNPLANNED').map((i) => i.topicId!)
    )
    const existingRefKeys = new Map(existingItems.map((i) => [i.refKey, i]))
    let maxPosition = existingItems.reduce((max, i) => Math.max(max, i.position), 0)

    // 1. Progress / Reviewed questions on this date
    const reviewedProgress = await db.progress.findMany({
      where: {
        userId,
        lastReviewedAt: {
          gte: startOfDay,
          lte: endOfDay,
        },
      },
      include: {
        question: {
          select: {
            id: true,
            topicId: true,
            topic: { select: { id: true, name: true } },
          },
        },
      },
    })

    const topicQuestionCounts: Record<number, { count: number; name: string }> = {}
    for (const p of reviewedProgress) {
      const tid = p.question?.topicId ?? -1
      const tname = p.question?.topic?.name || 'General Questions'
      if (!topicQuestionCounts[tid]) {
        topicQuestionCounts[tid] = { count: 0, name: tname }
      }
      topicQuestionCounts[tid].count++
    }

    const writes: Promise<unknown>[] = []

    for (const [tidStr, { count, name }] of Object.entries(topicQuestionCounts)) {
      const tid = Number(tidStr)
      if (tid > 0 && plannedTopicIds.has(tid)) {
        const plannedItem = existingItems.find((i) => i.topicId === tid && i.kind !== 'UNPLANNED')
        if (plannedItem && plannedItem.doneCount < count) {
          const isDone = plannedItem.targetCount > 0 && count >= plannedItem.targetCount
          writes.push(
            db.planItem.update({
              where: { id: plannedItem.id },
              data: {
                doneCount: count,
                ...(isDone ? { status: 'DONE', completedAt: new Date() } : {}),
              },
            })
          )
        }
      } else {
        const refKey = `unplanned-topic-${tid}-${dateStr}`
        const existing = existingRefKeys.get(refKey)
        if (existing) {
          if (existing.doneCount !== count || existing.status !== 'DONE') {
            writes.push(
              db.planItem.update({
                where: { id: existing.id },
                data: {
                  title: `Studied ${count} question${count === 1 ? '' : 's'} · ${name}`,
                  targetCount: count,
                  doneCount: count,
                  status: 'DONE',
                  completedAt: existing.completedAt || new Date(),
                },
              })
            )
          }
        } else {
          maxPosition++
          writes.push(
            db.planItem.create({
              data: {
                userId,
                date: dateStr,
                title: `Studied ${count} question${count === 1 ? '' : 's'} · ${name}`,
                topicId: tid > 0 ? tid : null,
                targetCount: count,
                doneCount: count,
                status: 'DONE',
                kind: 'UNPLANNED',
                notes: 'Auto-recorded extra study (unplanned)',
                refKey,
                position: maxPosition,
                completedAt: new Date(),
              },
            })
          )
        }
      }
    }

    // 2. SQL Lab solved problems on this date
    const sqlSetting = await db.setting.findUnique({
      where: { userId_key: { userId, key: 'sql-lab-solved-details' } },
    })
    if (sqlSetting?.value) {
      try {
        const solvedDetails: Record<string, { solvedAt: string }> = JSON.parse(sqlSetting.value)
        let sqlSolvedCount = 0
        for (const det of Object.values(solvedDetails)) {
          if (det?.solvedAt) {
            const sDate = new Date(det.solvedAt)
            if (sDate >= startOfDay && sDate <= endOfDay) {
              sqlSolvedCount++
            }
          }
        }

        if (sqlSolvedCount > 0) {
          const refKey = `unplanned-sql-${dateStr}`
          const existing = existingRefKeys.get(refKey)
          if (existing) {
            if (existing.doneCount !== sqlSolvedCount || existing.status !== 'DONE') {
              writes.push(
                db.planItem.update({
                  where: { id: existing.id },
                  data: {
                    title: `Solved ${sqlSolvedCount} problem${sqlSolvedCount === 1 ? '' : 's'} in SQL Lab`,
                    targetCount: sqlSolvedCount,
                    doneCount: sqlSolvedCount,
                    status: 'DONE',
                    completedAt: existing.completedAt || new Date(),
                  },
                })
              )
            }
          } else {
            maxPosition++
            writes.push(
              db.planItem.create({
                data: {
                  userId,
                  date: dateStr,
                  title: `Solved ${sqlSolvedCount} problem${sqlSolvedCount === 1 ? '' : 's'} in SQL Lab`,
                  topicId: null,
                  targetCount: sqlSolvedCount,
                  doneCount: sqlSolvedCount,
                  status: 'DONE',
                  kind: 'UNPLANNED',
                  notes: 'Auto-recorded extra SQL practice (unplanned)',
                  refKey,
                  position: maxPosition,
                  completedAt: new Date(),
                },
              })
            )
          }
        }
      } catch {
        /* ignore */
      }
    }

    if (writes.length > 0) {
      await Promise.all(writes)
    }
  } catch (err) {
    console.error('syncUnplannedActivity error', err)
  }
}

/**
 * GET  ?month=YYYY-MM  → calendar data for the month:
 *   items (with topics), per-day study seconds (from StudySession),
 *   per-day plan counts, day reviews.
 * POST { date, title, topicId?, targetCount?, notes?, kind? }     → add plan item OR { action: 'sync', date? }
 * PATCH { id, status?, title?, targetCount?, doneCount?, notes? } → update item
 * DELETE ?id=                                                      → remove item
 */
export async function GET(req: NextRequest) {
  try {
    const user = await getSessionUser(req)
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const url = new URL(req.url)
    const forceSync = url.searchParams.get('sync') === '1'
    const nowMs = Date.now()
    const lastSync = lastAutoSyncAt.get(user.id) ?? 0
    if (forceSync || nowMs - lastSync > AUTO_SYNC_TTL_MS) {
      const today = istDateString()
      await syncUnplannedActivity(user.id, today)
      lastAutoSyncAt.set(user.id, nowMs)
    }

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
        where: { userId: user.id, date: { gte: first, lte: last }, durationSec: { gt: 0 } },
        select: {
          id: true,
          date: true,
          durationSec: true,
          source: true,
          startedAt: true,
          endedAt: true,
          topicId: true,
          topic: { select: { id: true, name: true, color: true } },
        },
        orderBy: { startedAt: 'desc' },
      }),
      db.dayReview.findMany({
        where: { userId: user.id, date: { gte: first, lte: last } },
      }),
    ])

    // per-day aggregates
    const days: Record<
      string,
      { studySec: number; sources: string[]; topicIds: number[]; topicNames: string[]; total: number; done: number; skipped: number; unplanned: number }
    > = {}
    for (const s of sessions) {
      if (!days[s.date]) days[s.date] = { studySec: 0, sources: [], topicIds: [], topicNames: [], total: 0, done: 0, skipped: 0, unplanned: 0 }
      const dur = Math.max(0, s.durationSec || 0)
      if (dur <= 0) continue
      days[s.date].studySec += dur
      if (!days[s.date].sources.includes(s.source)) days[s.date].sources.push(s.source)
      if (s.topicId && !days[s.date].topicIds.includes(s.topicId)) days[s.date].topicIds.push(s.topicId)
      if (s.topic?.name && !days[s.date].topicNames.includes(s.topic.name)) days[s.date].topicNames.push(s.topic.name)
    }
    for (const it of items) {
      if (!days[it.date]) days[it.date] = { studySec: 0, sources: [], topicIds: [], topicNames: [], total: 0, done: 0, skipped: 0, unplanned: 0 }
      days[it.date].total++
      if (it.status === 'DONE') days[it.date].done++
      if (it.status === 'SKIPPED') days[it.date].skipped++
      if (it.kind === 'UNPLANNED') days[it.date].unplanned++
    }

    return NextResponse.json({ month: monthStr, items, days, reviews, sessions })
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

    // Manual or on-demand sync action
    if (body?.action === 'sync') {
      const syncDate = typeof body?.date === 'string' && DATE_RE.test(body.date) ? body.date : istDateString()
      await syncUnplannedActivity(user.id, syncDate)
      return NextResponse.json({ ok: true, syncedDate: syncDate })
    }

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
    const kind = typeof body?.kind === 'string' && ['STUDY', 'UNPLANNED', 'REVISION'].includes(body.kind)
      ? body.kind
      : 'STUDY'
    const refKey = typeof body?.refKey === 'string' ? body.refKey.trim().slice(0, 120) : ''
    const status = kind === 'UNPLANNED' ? 'DONE' : 'PENDING'

    if (refKey) {
      const existing = await db.planItem.findFirst({
        where: { userId: user.id, date, refKey },
        include: { topic: { select: { id: true, name: true, color: true, icon: true } } },
      })
      if (existing) {
        return NextResponse.json({ ...existing, alreadyPlanned: true }, { status: 200 })
      }
    }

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
        doneCount: kind === 'UNPLANNED' ? targetCount : 0,
        status,
        kind,
        refKey,
        notes,
        position: (last?.position ?? 0) + 1,
        completedAt: kind === 'UNPLANNED' ? new Date() : null,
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
