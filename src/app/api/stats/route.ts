import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSessionUser } from '@/lib/auth'
import { getXp } from '@/lib/server-xp'
import { levelFromXp } from '@/lib/gamification'
import { istDateString, istDateStringOffset } from '@/lib/ist-date'
import { getUserSelectedTopicIds } from '@/lib/user-scope'

export const dynamic = 'force-dynamic'

// GET — dashboard stats for the LOGGED-IN user (all numbers are per account,
// so they look identical on every device you log in from).
export async function GET(req: NextRequest) {
  try {
    const user = await getSessionUser(req)
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const now = new Date()
    const today = istDateString(now)
    const selectedTopicIds = await getUserSelectedTopicIds(user.id)
    const questionFilter = selectedTopicIds ? { topicId: { in: selectedTopicIds } } : undefined

    const [totalQuestions, notesCount, attempts, logs, settingGoal, xp, totalStudyAgg, todayStudyAgg, sessionDates] = await Promise.all([
      db.question.count({ where: questionFilter }),
      db.note.count({ where: { userId: user.id } }),
      db.quizAttempt.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: 'desc' },
        take: 10,
      }),
      db.studyLog.findMany({ where: { userId: user.id } }),
      db.setting.findUnique({ where: { userId_key: { userId: user.id, key: 'dailyGoal' } } }),
      getXp(user.id),
      db.studySession.aggregate({ where: { userId: user.id }, _sum: { durationSec: true } }),
      db.studySession.aggregate({ where: { userId: user.id, date: today }, _sum: { durationSec: true } }),
      db.studySession.findMany({
        where: { userId: user.id, durationSec: { gt: 0 } },
        select: { date: true },
        distinct: ['date'],
      }),
    ])

    const [allQuestions, myProgress] = await Promise.all([
      db.question.findMany({
        where: questionFilter,
        select: { id: true, topicId: true, topic: { select: { id: true, name: true, color: true, icon: true } } },
      }),
      db.progress.findMany({
        where: {
          userId: user.id,
          ...(selectedTopicIds ? { question: { topicId: { in: selectedTopicIds } } } : {}),
        },
      }),
    ])
    const progressByQ = new Map(myProgress.map((p) => [p.questionId, p]))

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
      const p = progressByQ.get(q.id)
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

    // streak + last 7 days (IST day buckets) — streak counts consecutive days with active study time
    const logMap = new Map(logs.map((l) => [l.date, l.reviewed]))
    const reviewedToday = logMap.get(today) ?? 0
    const activeDates = new Set(sessionDates.map((s) => s.date))

    let streak = 0
    let cursor = today
    if (!activeDates.has(today)) cursor = istDateStringOffset(-1, now)
    while (activeDates.has(cursor)) {
      streak++
      cursor = istDateStringOffset(-(streak + 1), now)
    }

    const last7: { date: string; reviewed: number }[] = []
    for (let i = 6; i >= 0; i--) {
      const ds = istDateStringOffset(-i, now)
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
      todayStudySec: todayStudyAgg._sum.durationSec ?? 0,
      totalStudySec: totalStudyAgg._sum.durationSec ?? 0,
    })
  } catch (e) {
    console.error('stats error', e)
    return NextResponse.json({ error: 'Failed to load stats' }, { status: 500 })
  }
}
