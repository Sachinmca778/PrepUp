import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSessionUser } from '@/lib/auth'

export const dynamic = 'force-dynamic'

const ALLOWED_SOURCES = new Set([
  'dashboard', 'topics', 'questions', 'study', 'cards', 'mcq', 'sql',
  'code', 'games', 'friends', 'insights', 'notes', 'planner', 'profile', 'settings',
])

/**
 * Study-time heartbeat. The client tracker sends accumulated active seconds
 * every ~30s while the tab is visible. Sessions are keyed by (userId, sid)
 * where sid is a client-generated segment id (new segment on topic/tab change).
 */
export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser(req)
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await req.json().catch(() => null)
    if (!body) return NextResponse.json({ error: 'Invalid body' }, { status: 400 })

    const sid = typeof body.sid === 'string' ? body.sid.slice(0, 64) : ''
    if (!sid) return NextResponse.json({ error: 'sid required' }, { status: 400 })

    const addSec = Math.max(0, Math.min(300, Math.floor(Number(body.addSec) || 0)))
    const source = ALLOWED_SOURCES.has(body.source) ? body.source : 'APP'
    const date = typeof body.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(body.date)
      ? body.date
      : new Date().toISOString().slice(0, 10)
    let topicId = Number(body.topicId)
    if (!Number.isInteger(topicId) || topicId <= 0) topicId = -1
    if (topicId > 0) {
      const t = await db.topic.findUnique({ where: { id: topicId }, select: { id: true } })
      if (!t) topicId = -1
    }

    const existing = await db.studySession.findFirst({
      where: { userId: user.id, sid },
      select: { id: true, durationSec: true },
    })

    if (existing) {
      const updated = await db.studySession.update({
        where: { id: existing.id },
        data: {
          durationSec: existing.durationSec + addSec,
          endedAt: new Date(),
          ...(topicId > 0 ? { topicId } : {}),
        },
      })
      return NextResponse.json({ ok: true, id: updated.id, durationSec: updated.durationSec })
    }

    const created = await db.studySession.create({
      data: {
        sid,
        userId: user.id,
        topicId: topicId > 0 ? topicId : null,
        source,
        date,
        durationSec: addSec,
        endedAt: addSec > 0 ? new Date() : null,
      },
    })
    return NextResponse.json({ ok: true, id: created.id, durationSec: created.durationSec })
  } catch (e) {
    console.error('study heartbeat error', e)
    return NextResponse.json({ error: 'Heartbeat failed' }, { status: 500 })
  }
}
