import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSessionUser } from '@/lib/auth'

export const dynamic = 'force-dynamic'

function localDate(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/**
 * Personal study profile: time totals, per-topic / per-source breakdown,
 * last-30-day series, recent sessions and a personal study-day streak.
 */
export async function GET(req: NextRequest) {
  try {
    const user = await getSessionUser(req)
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const dbUser = await db.user.findUnique({
      where: { id: user.id },
      select: { id: true, name: true, email: true, createdAt: true },
    })

    const sessions = await db.studySession.findMany({
      where: { userId: user.id },
      include: { topic: { select: { id: true, name: true, color: true, icon: true, category: true } } },
      orderBy: { startedAt: 'desc' },
    })

    const now = new Date()
    const today = localDate(now)
    const weekAgo = new Date(now)
    weekAgo.setDate(weekAgo.getDate() - 6)
    const weekStart = localDate(weekAgo)

    let totalSec = 0
    let todaySec = 0
    let weekSec = 0
    const byTopic = new Map<number, { name: string; color: string; icon: string; category: string; sec: number }>()
    const bySource = new Map<string, number>()
    const byDate = new Map<string, number>()

    for (const s of sessions) {
      const dur = Math.max(0, s.durationSec || 0)
      if (dur <= 0) continue
      totalSec += dur
      bySource.set(s.source, (bySource.get(s.source) ?? 0) + dur)
      byDate.set(s.date, (byDate.get(s.date) ?? 0) + dur)
      if (s.date === today) todaySec += dur
      if (s.date >= weekStart) weekSec += dur
      if (s.topic) {
        const agg = byTopic.get(s.topic.id) ?? {
          name: s.topic.name,
          color: s.topic.color,
          icon: s.topic.icon,
          category: s.topic.category,
          sec: 0,
        }
        agg.sec += dur
        byTopic.set(s.topic.id, agg)
      }
    }

    // personal streak: consecutive days (ending today/yesterday) with any study time
    let streak = 0
    const d = new Date(now)
    if ((byDate.get(today) ?? 0) === 0) d.setDate(d.getDate() - 1)
    while ((byDate.get(localDate(d)) ?? 0) > 0) {
      streak++
      d.setDate(d.getDate() - 1)
    }

    // last 30 days series
    const last30: { date: string; sec: number }[] = []
    for (let i = 29; i >= 0; i--) {
      const dd = new Date(now)
      dd.setDate(dd.getDate() - i)
      const ds = localDate(dd)
      last30.push({ date: ds, sec: byDate.get(ds) ?? 0 })
    }

    // planner stats (last 30 days): completion rate
    const monthDates = new Set(last30.map((x) => x.date))
    const plans = await db.planItem.findMany({ where: { userId: user.id } })
    let planTotal = 0
    let planDone = 0
    const plansByDate = new Map<string, { total: number; done: number }>()
    for (const p of plans) {
      planTotal++
      if (p.status === 'DONE') planDone++
      const agg = plansByDate.get(p.date) ?? { total: 0, done: 0 }
      agg.total++
      if (p.status === 'DONE') agg.done++
      plansByDate.set(p.date, agg)
    }
    let recentPlanDone = 0
    let recentPlanTotal = 0
    for (const [date, agg] of plansByDate) {
      if (monthDates.has(date) && date <= today) {
        recentPlanTotal += agg.total
        recentPlanDone += agg.done
      }
    }

    const topicsBreakdown = Array.from(byTopic.entries())
      .map(([id, v]) => ({ id, ...v }))
      .sort((a, b) => b.sec - a.sec)

    const recentSessions = sessions
      .filter((s) => (s.durationSec ?? 0) > 0)
      .slice(0, 12)
      .map((s) => ({
        id: s.id,
        source: s.source,
        topic: s.topic ? { id: s.topic.id, name: s.topic.name, color: s.topic.color } : null,
        date: s.date,
        startedAt: s.startedAt,
        durationSec: s.durationSec,
      }))

    return NextResponse.json({
      user: dbUser,
      totals: {
        totalSec,
        todaySec,
        weekSec,
        activeDays: byDate.size,
        streak,
        sessionsCount: sessions.filter((s) => (s.durationSec ?? 0) > 0).length,
        avgSecPerDay: byDate.size > 0 ? Math.round(totalSec / byDate.size) : 0,
      },
      byTopic: topicsBreakdown,
      bySource: Array.from(bySource.entries())
        .map(([source, sec]) => ({ source, sec }))
        .sort((a, b) => b.sec - a.sec),
      last30,
      planner: {
        totalItems: planTotal,
        doneItems: planDone,
        recentDone: recentPlanDone,
        recentTotal: recentPlanTotal,
        completionPct: recentPlanTotal > 0 ? Math.round((recentPlanDone / recentPlanTotal) * 100) : null,
      },
      recentSessions,
    })
  } catch (e) {
    console.error('profile GET error', e)
    return NextResponse.json({ error: 'Failed to load profile' }, { status: 500 })
  }
}
