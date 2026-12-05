import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSessionUser } from '@/lib/auth'
import { istDateString } from '@/lib/ist-date'

export const dynamic = 'force-dynamic'

const ALLOWED_SOURCES = new Set([
  'dashboard', 'topics', 'questions', 'study', 'cards', 'mcq', 'sql',
  'code', 'games', 'friends', 'insights', 'notes', 'planner', 'profile', 'settings',
  'chatgpt', 'leetcode', 'docs', 'video', 'book', 'external',
])

const MAX_HEARTBEAT_SEC = 120
const MAX_MANUAL_SEC = 7200 // 2 hours max per manual/external log
const JITTER_GRACE_SEC = 1

/**
 * Study-time heartbeat. The client tracker sends accumulated active seconds
 * every ~30s while the tab is visible and the user is active.
 * Server enforces IST date consistency and a wall-clock cap across ALL sessions
 * of the user so multiple open tabs or devices can never double-count time.
 */
export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser(req)
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await req.json().catch(() => null)
    if (!body) return NextResponse.json({ error: 'Invalid body' }, { status: 400 })

    const isManual = body.manual === true
    const sid = typeof body.sid === 'string' && body.sid.trim()
      ? body.sid.slice(0, 64)
      : isManual
        ? `manual-${Date.now()}`
        : ''
    if (!sid) return NextResponse.json({ error: 'sid required' }, { status: 400 })

    const capSec = isManual ? MAX_MANUAL_SEC : MAX_HEARTBEAT_SEC
    const rawAddSec = Math.max(0, Math.min(capSec, Math.floor(Number(body.addSec) || 0)))
    if (rawAddSec <= 0) {
      return NextResponse.json({ ok: true, durationSec: 0, addedSec: 0, skipped: true })
    }

    const source = ALLOWED_SOURCES.has(body.source) ? body.source : 'APP'
    const now = new Date()
    const date = istDateString(now)

    let topicId = Number(body.topicId)
    if (!Number.isInteger(topicId) || topicId <= 0) topicId = -1
    if (topicId > 0) {
      const t = await db.topic.findUnique({ where: { id: topicId }, select: { id: true } })
      if (!t) topicId = -1
    }

    const [existing, latestSession] = await Promise.all([
      db.studySession.findFirst({
        where: { userId: user.id, sid },
        select: { id: true, durationSec: true },
      }),
      db.studySession.findFirst({
        where: { userId: user.id, endedAt: { not: null } },
        orderBy: { endedAt: 'desc' },
        select: { endedAt: true },
      }),
    ])

    // Anti-overcount wall-clock cap for automatic heartbeats (skipped for explicit manual/external logs)
    let addSec = rawAddSec
    if (!isManual && latestSession?.endedAt) {
      const elapsedSec = Math.max(0, Math.floor((now.getTime() - latestSession.endedAt.getTime()) / 1000))
      if (elapsedSec < MAX_HEARTBEAT_SEC) {
        addSec = Math.min(rawAddSec, elapsedSec + JITTER_GRACE_SEC)
      }
    }

    if (addSec <= 0) {
      return NextResponse.json({ ok: true, durationSec: existing?.durationSec ?? 0, addedSec: 0, skipped: true })
    }

    if (existing) {
      const updated = await db.studySession.update({
        where: { id: existing.id },
        data: {
          durationSec: existing.durationSec + addSec,
          endedAt: now,
          ...(topicId > 0 ? { topicId } : {}),
        },
      })
      return NextResponse.json({ ok: true, id: updated.id, durationSec: updated.durationSec, addedSec: addSec })
    }

    // Back-date startedAt by addSec so (endedAt - startedAt) matches actual studied span
    const startedAt = new Date(now.getTime() - addSec * 1000)
    const created = await db.studySession.create({
      data: {
        sid,
        userId: user.id,
        topicId: topicId > 0 ? topicId : null,
        source,
        date,
        startedAt,
        durationSec: addSec,
        endedAt: now,
      },
    })
    return NextResponse.json({ ok: true, id: created.id, durationSec: created.durationSec, addedSec: addSec })
  } catch (e) {
    console.error('study heartbeat error', e)
    return NextResponse.json({ error: 'Heartbeat failed' }, { status: 500 })
  }
}
