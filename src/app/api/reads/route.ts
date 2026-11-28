import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSessionUser } from '@/lib/auth'
import { addXp } from '@/lib/server-xp'
import { istDateString, istDateStringOffset } from '@/lib/ist-date'

export const dynamic = 'force-dynamic'

const REVISION_OFFSETS = [1, 3, 7]

/**
 * GET — the current user's reading marks per topic:
 *   reads: [{ topicId, timesRead, lastReadAt, dates: [...], studySec, revisions }]
 */
export async function GET(req: NextRequest) {
  try {
    const user = await getSessionUser(req)
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const [readRows, sessionRows, planRows] = await Promise.all([
      db.topicRead.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: 'desc' },
        select: { topicId: true, date: true, createdAt: true },
      }),
      db.studySession.groupBy({
        by: ['topicId'],
        where: { userId: user.id },
        _sum: { durationSec: true },
      }),
      db.planItem.findMany({
        where: { userId: user.id, kind: 'REVISION' },
        select: { topicId: true, status: true, date: true },
      }),
    ])

    const secByTopic = new Map<number, number>()
    for (const s of sessionRows) {
      if (s.topicId == null) continue
      secByTopic.set(s.topicId, (secByTopic.get(s.topicId) ?? 0) + (s._sum.durationSec ?? 0))
    }

    const revByTopic = new Map<number, { done: number; pending: number; nextDate: string | null }>()
    for (const p of planRows) {
      if (p.topicId == null) continue
      const cur = revByTopic.get(p.topicId) ?? { done: 0, pending: 0, nextDate: null }
      if (p.status === 'DONE') cur.done++
      else if (p.status === 'PENDING') {
        cur.pending++
        if (!cur.nextDate || p.date < cur.nextDate) cur.nextDate = p.date
      }
      revByTopic.set(p.topicId, cur)
    }

    const byTopic = new Map<
      number,
      {
        topicId: number
        timesRead: number
        lastReadAt: Date
        dates: string[]
        studySec: number
        revisions: { done: number; pending: number; nextDate: string | null }
      }
    >()
    for (const r of readRows) {
      const cur = byTopic.get(r.topicId) ?? {
        topicId: r.topicId,
        timesRead: 0,
        lastReadAt: r.createdAt,
        dates: [],
        studySec: secByTopic.get(r.topicId) ?? 0,
        revisions: revByTopic.get(r.topicId) ?? { done: 0, pending: 0, nextDate: null },
      }
      cur.timesRead++
      cur.dates.push(r.date)
      if (r.createdAt > cur.lastReadAt) cur.lastReadAt = r.createdAt
      byTopic.set(r.topicId, cur)
    }

    return NextResponse.json({ reads: [...byTopic.values()] })
  } catch (e) {
    console.error('reads GET error', e)
    return NextResponse.json({ error: 'Failed to load reading marks' }, { status: 500 })
  }
}

/**
 * POST { topicId } — "padha!" mark.
 * One row per read (multi-device, server-side, safe).
 * Auto-schedules spaced-repetition revision plan items at D+1 / D+3 / D+7
 * (old pending auto-revisions for the topic are replaced by the fresh schedule).
 */
export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser(req)
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await req.json().catch(() => null)
    const topicId = Number(body?.topicId)
    if (!Number.isInteger(topicId) || topicId <= 0) {
      return NextResponse.json({ error: 'topicId required' }, { status: 400 })
    }
    const topic = await db.topic.findUnique({ where: { id: topicId }, select: { id: true, name: true } })
    if (!topic) return NextResponse.json({ error: 'Topic not found' }, { status: 404 })

    const today = istDateString()
    await db.topicRead.create({ data: { userId: user.id, topicId, date: today } })
    const timesRead = await db.topicRead.count({ where: { userId: user.id, topicId } })

    // --- reset old pending auto-revisions for this topic, then reschedule ---
    await db.planItem.deleteMany({
      where: {
        userId: user.id,
        kind: 'REVISION',
        status: 'PENDING',
        refKey: { startsWith: `rev-${topicId}-` },
      },
    })

    const last = await db.planItem.findFirst({
      where: { userId: user.id, date: today },
      orderBy: { position: 'desc' },
      select: { position: true },
    })
    let pos = last?.position ?? 0

    const revisionDates: string[] = []
    for (const off of REVISION_OFFSETS) {
      const date = istDateStringOffset(off)
      revisionDates.push(date)
      await db.planItem.create({
        data: {
          userId: user.id,
          date,
          title: `Revise: ${topic.name} — ${off === 1 ? 'kal (1 din baad)' : `${off} din baad`}`,
          topicId,
          kind: 'REVISION',
          refKey: `rev-${topicId}-${off}`,
          position: ++pos,
        },
      })
    }

    const { totalXp, level } = await addXp(user.id, 2)

    return NextResponse.json({ ok: true, timesRead, revisionDates, xpGained: 2, totalXp, level })
  } catch (e) {
    console.error('reads POST error', e)
    return NextResponse.json({ error: 'Failed to save reading mark' }, { status: 500 })
  }
}
