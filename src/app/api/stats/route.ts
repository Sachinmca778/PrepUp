import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getXp } from '@/lib/server-xp'
import { levelFromXp } from '@/lib/gamification'

export const dynamic = 'force-dynamic'

function fmtDate(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`
}

export async function GET() {
  try {
    const now = new Date()

    const [totalQuestions, notesCount, attempts, logs, settingGoal, xp] = await Promise.all([
      db.question.count(),
      db.note.count(),
      db.quizAttempt.findMany({ orderBy: { createdAt: 'desc' }, take: 10 }),
      db.studyLog.findMany(),
      db.setting.findUnique({ where: { key: 'dailyGoal' } }),
      getXp(),
    ])

    const allQuestions = await db.question.findMany({
      include: {
        topic: { select: { id: true, name: true, color: true, icon: true } },
        progress: true,
      },
    })

    let learned = 0
    let revise = 0
    let bookmark = 0
    let dueToday = 0
    let freshCount = 0

    const topicAgg = new Map<
      number,
      { name: string; color: string; icon: string; total: number; learned: number; revise: number; due: number; wrong: number }
    >()

    for (const q of allQuestions) {
      const p = q.progress
      if (!p) {
        freshCount++
      } else {
        if (p.status === 'LEARNED') learned++
        if (p.status === 'REVISE') revise++
        if (p.status === 'BOOKMARK') bookmark++
        if (p.nextReviewAt && p.nextReviewAt <= now) dueToday++
      }

      const agg = topicAgg.get(q.topicId) ?? {
        name: q.topic.name,
        color: q.topic.color,
        icon: q.topic.icon,
        total: 0,
        learned: 0,
        revise: 0,
        due: 0,
        wrong: 0,
      }
      agg.total++
      if (p?.status === 'LEARNED') agg.learned++
      if (p?.status === 'REVISE') agg.revise++
      if (p?.nextReviewAt && p.nextReviewAt <= now) agg.due++
      agg.wrong += p?.wrongCount ?? 0
      topicAgg.set(q.topicId, agg)
    }

    const topics = Array.from(topicAgg.entries()).map(([id, v]) => ({ id, ...v }))

    // weak topics: most wrong answers + revise marks
    const weakTopics = [...topics]
      .filter((t) => t.wrong + t.revise > 0)
      .sort((a, b) => b.wrong + b.revise - (a.wrong + a.revise))
      .slice(0, 3)
      .map((t) => ({ name: t.name, color: t.color, wrong: t.wrong, revise: t.revise, total: t.total }))

    // streak + last 7 days
    const logMap = new Map(logs.map((l) => [l.date, l.reviewed]))
    const today = fmtDate(now)
    const reviewedToday = logMap.get(today) ?? 0

    let streak = 0
    const d = new Date(now)
    if (reviewedToday === 0) d.setDate(d.getDate() - 1)
    while ((logMap.get(fmtDate(d)) ?? 0) > 0) {
      streak++
      d.setDate(d.getDate() - 1)
    }

    const last7: { date: string; reviewed: number }[] = []
    for (let i = 6; i >= 0; i--) {
      const dd = new Date(now)
      dd.setDate(dd.getDate() - i)
      const ds = fmtDate(dd)
      last7.push({ date: ds.slice(5), reviewed: logMap.get(ds) ?? 0 })
    }

    const bestScore =
      attempts.length > 0
        ? Math.max(
            ...attempts.map((a) =>
              a.totalQuestions > 0 ? Math.round((a.correct / a.totalQuestions) * 100) : 0
            )
          )
        : 0

    return NextResponse.json({
      totalQuestions,
      learned,
      revise,
      bookmark,
      notesCount,
      dueToday,
      freshCount,
      reviewedToday,
      dailyGoal: Number(settingGoal?.value ?? 10),
      streak,
      bestScore,
      xp,
      level: levelFromXp(xp),
      attempts,
      topics,
      weakTopics,
      last7,
    })
  } catch (e) {
    console.error('stats error', e)
    return NextResponse.json({ error: 'Failed to load stats' }, { status: 500 })
  }
}
