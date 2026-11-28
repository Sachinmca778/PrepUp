import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSessionUser } from '@/lib/auth'
import { levelFromXp } from '@/lib/gamification'
import { istDateString, istDateStringOffset } from '@/lib/ist-date'

export const dynamic = 'force-dynamic'

/** consecutive active days ending today (or yesterday, so today's unfinished day doesn't break it) */
function streakFrom(dates: Set<string>): number {
  const today = istDateString()
  const yesterday = istDateStringOffset(-1)
  let start: string | null = null
  if (dates.has(today)) start = today
  else if (dates.has(yesterday)) start = yesterday
  if (!start) return 0
  let streak = 0
  let cursor = new Date(start + 'T00:00:00Z')
  for (;;) {
    const key = cursor.toISOString().slice(0, 10)
    if (!dates.has(key)) break
    streak++
    cursor = new Date(cursor.getTime() - 24 * 60 * 60 * 1000)
  }
  return streak
}

/**
 * GET — comparison of every signed-up user (friends leaderboard):
 * study time today / week / total, plan completion vs target, topics read,
 * learned questions, streak, XP + level. Current user flagged with `isMe`.
 */
export async function GET(req: NextRequest) {
  try {
    const me = await getSessionUser(req)
    if (!me) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const today = istDateString()
    const weekAgo = istDateStringOffset(-6)

    const [users, sessions, reads, plans, progress, studyLogs, codeSolves, quizAttempts] =
      await Promise.all([
        db.user.findMany({
          select: { id: true, name: true, email: true, xp: true, createdAt: true },
          orderBy: { id: 'asc' },
        }),
        db.studySession.findMany({
          select: { userId: true, date: true, durationSec: true, startedAt: true },
        }),
        db.topicRead.findMany({ select: { userId: true, topicId: true } }),
        db.planItem.findMany({ select: { userId: true, status: true, targetCount: true, doneCount: true } }),
        db.progress.findMany({ select: { userId: true, status: true } }),
        db.studyLog.findMany({ select: { userId: true, date: true } }),
        db.codeSolve.findMany({ select: { userId: true, problemId: true } }),
        db.quizAttempt.findMany({ select: { userId: true, correct: true, totalQuestions: true } }),
      ])

    type Row = {
      id: number
      name: string
      emailHint: string
      isMe: boolean
      todaySec: number
      weekSec: number
      totalSec: number
      planTotal: number
      planDone: number
      planRate: number
      topicsRead: number
      learned: number
      codeSolved: number
      quizAvg: number | null
      streak: number
      xp: number
      level: ReturnType<typeof levelFromXp>
      lastActiveAt: string | null
    }

    const activeDays = new Map<number, Set<string>>()
    const lastActive = new Map<number, Date>()

    const rows: Row[] = users.map((u) => {
      const days = new Set<string>()
      activeDays.set(u.id, days)
      return {
        id: u.id,
        name: u.name,
        emailHint: u.email.replace(/(.{2}).*(@).*/, '$1***$2') + u.email.split('@')[1]?.slice(-4),
        isMe: u.id === me.id,
        todaySec: 0,
        weekSec: 0,
        totalSec: 0,
        planTotal: 0,
        planDone: 0,
        planRate: 0,
        topicsRead: 0,
        learned: 0,
        codeSolved: 0,
        quizAvg: null,
        streak: 0,
        xp: u.xp,
        level: levelFromXp(u.xp),
        lastActiveAt: null,
      }
    })
    const byId = new Map(rows.map((r) => [r.id, r]))

    for (const s of sessions) {
      const r = byId.get(s.userId)
      if (!r) continue
      const dur = Math.max(0, s.durationSec || 0)
      r.totalSec += dur
      if (s.date === today) r.todaySec += dur
      if (s.date >= weekAgo) r.weekSec += dur
      if (dur > 0) activeDays.get(s.userId)?.add(s.date)
      if (s.startedAt && (!lastActive.get(s.userId) || s.startedAt > lastActive.get(s.userId)!)) {
        lastActive.set(s.userId, s.startedAt)
      }
    }
    for (const l of studyLogs) activeDays.get(l.userId)?.add(l.date)

    const topicsReadSet = new Map<number, Set<number>>()
    for (const t of reads) {
      if (!topicsReadSet.has(t.userId)) topicsReadSet.set(t.userId, new Set())
      topicsReadSet.get(t.userId)!.add(t.topicId)
    }
    const codeSet = new Map<number, Set<number>>()
    for (const c of codeSolves) {
      if (!codeSet.has(c.userId)) codeSet.set(c.userId, new Set())
      codeSet.get(c.userId)!.add(c.problemId)
    }
    const quizByUser = new Map<number, { c: number; t: number }>()
    for (const q of quizAttempts) {
      const cur = quizByUser.get(q.userId) ?? { c: 0, t: 0 }
      cur.c += q.correct
      cur.t += q.totalQuestions
      quizByUser.set(q.userId, cur)
    }

    for (const r of rows) {
      r.topicsRead = topicsReadSet.get(r.id)?.size ?? 0
      r.codeSolved = codeSet.get(r.id)?.size ?? 0
      const q = quizByUser.get(r.id)
      r.quizAvg = q && q.t > 0 ? Math.round((q.c / q.t) * 100) : null
      r.streak = streakFrom(activeDays.get(r.id) ?? new Set())
      const la = lastActive.get(r.id)
      r.lastActiveAt = la ? la.toISOString() : null
    }
    for (const p of plans) {
      const r = byId.get(p.userId)
      if (!r) continue
      r.planTotal++
      if (p.status === 'DONE') r.planDone++
    }
    for (const r of rows) {
      r.planRate = r.planTotal > 0 ? Math.round((r.planDone / r.planTotal) * 100) : 0
    }
    for (const p of progress) {
      const r = byId.get(p.userId)
      if (!r) continue
      if (p.status === 'LEARNED') r.learned++
    }

    // default ranking: this week's effort, then total
    rows.sort((a, b) => b.weekSec - a.weekSec || b.totalSec - a.totalSec || b.xp - a.xp)
    rows.forEach((r, i) => ((r as Row & { rank: number }).rank = i + 1))

    return NextResponse.json({
      me: me.id,
      total: rows.length,
      rows: rows.map((r) => ({ ...r, rank: (r as Row & { rank: number }).rank })),
    })
  } catch (e) {
    console.error('leaderboard error', e)
    return NextResponse.json({ error: 'Failed to load leaderboard' }, { status: 500 })
  }
}
