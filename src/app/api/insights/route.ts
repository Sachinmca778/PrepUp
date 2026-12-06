import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSessionUser } from '@/lib/auth'
import { getXp } from '@/lib/server-xp'
import { levelFromXp } from '@/lib/gamification'
import { istDateString, istDateStringOffset } from '@/lib/ist-date'
import { getUserSelectedTopicIds } from '@/lib/user-scope'

export const dynamic = 'force-dynamic'

function fmtDate(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`
}

// GET — everything the Insights tab needs, for the logged-in user
export async function GET(req: NextRequest) {
  try {
    const user = await getSessionUser(req)
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const now = new Date()
    const selectedTopicIds = await getUserSelectedTopicIds(user.id)

    const [
      xp,
      logs,
      progresses,
      attempts,
      games,
      topicsCount,
      questionsCount,
      notesCount,
      reviewLogs,
      explainCount,
      sessionDates,
    ] = await Promise.all([
      getXp(user.id),
      db.studyLog.findMany({ where: { userId: user.id } }),
      db.progress.findMany({
        where: {
          userId: user.id,
          ...(selectedTopicIds ? { question: { topicId: { in: selectedTopicIds } } } : {}),
        },
        include: { question: { include: { topic: { select: { name: true, color: true } } } } },
      }),
      db.quizAttempt.findMany({ where: { userId: user.id }, orderBy: { createdAt: 'desc' }, take: 8 }),
      db.gameResult.findMany({ where: { userId: user.id }, orderBy: { createdAt: 'desc' }, take: 8 }),
      db.topic.count({ where: selectedTopicIds ? { id: { in: selectedTopicIds } } : undefined }),
      db.question.count({ where: selectedTopicIds ? { topicId: { in: selectedTopicIds } } : undefined }),
      db.note.count({ where: { userId: user.id } }),
      db.reviewLog.findMany({
        where: { userId: user.id, confidence: { not: null } },
        select: { confidence: true, recalled: true },
      }),
      db.reviewLog.count({ where: { userId: user.id, explained: true } }),
      db.studySession.findMany({
        where: { userId: user.id, durationSec: { gt: 0 } },
        select: { date: true },
        distinct: ['date'],
      }),
    ])

    const level = levelFromXp(xp)

    // ---- heatmap: last 84 days (12 weeks), IST day buckets ----
    const logMap = new Map(logs.map((l) => [l.date, l.reviewed]))
    const heatmap: { date: string; count: number }[] = []
    for (let i = 83; i >= 0; i--) {
      const ds = istDateStringOffset(-i, now)
      heatmap.push({ date: ds, count: logMap.get(ds) ?? 0 })
    }

    // ---- due forecast: next 14 days ----
    const forecast: { date: string; count: number }[] = []
    const fcMap = new Map<string, number>()
    for (const p of progresses) {
      if (!p.nextReviewAt) continue
      const ds = fmtDate(p.nextReviewAt)
      fcMap.set(ds, (fcMap.get(ds) ?? 0) + 1)
    }
    for (let i = 0; i < 14; i++) {
      const d = new Date(now)
      d.setDate(d.getDate() + i)
      const ds = fmtDate(d)
      forecast.push({ date: ds, count: fcMap.get(ds) ?? 0 })
    }

    // ---- weak cards: most wrong answers ----
    const weakCards = progresses
      .filter((p) => p.wrongCount > 0)
      .sort((a, b) => b.wrongCount - a.wrongCount)
      .slice(0, 6)
      .map((p) => ({
        questionId: p.questionId,
        question: p.question.question,
        topic: p.question.topic.name,
        color: p.question.topic.color,
        wrongCount: p.wrongCount,
        box: p.box,
      }))

    // ---- confidence calibration ----
    let calibration: {
      total: number
      accurate: number
      pct: number
      overconfident: number
      underconfident: number
    } | null = null
    if (reviewLogs.length >= 5) {
      let accurate = 0
      let overconfident = 0
      let underconfident = 0
      for (const r of reviewLogs) {
        const predictedRecall = (r.confidence ?? 0) >= 4
        if (predictedRecall === r.recalled) accurate++
        else if (predictedRecall) overconfident++
        else underconfident++
      }
      calibration = {
        total: reviewLogs.length,
        accurate,
        pct: Math.round((accurate / reviewLogs.length) * 100),
        overconfident,
        underconfident,
      }
    }

    // ---- streak (IST day buckets, based on active study sessions) ----
    const today = istDateString(now)
    const reviewedToday = logMap.get(today) ?? 0
    const activeDates = new Set(sessionDates.map((s) => s.date))
    let streak = 0
    let cursor = today
    if (!activeDates.has(today)) cursor = istDateStringOffset(-1, now)
    while (activeDates.has(cursor)) {
      streak++
      cursor = istDateStringOffset(-(streak + 1), now)
    }

    const bestDay = logs.reduce((m, l) => Math.max(m, l.reviewed), 0)
    const totalReviews = logs.reduce((s, l) => s + l.reviewed, 0)
    const masteredCount = progresses.filter((p) => p.box >= 5).length
    const bestMockPct = attempts
      .filter((a) => a.totalQuestions >= 5)
      .reduce((m, a) => Math.max(m, Math.round((a.correct / a.totalQuestions) * 100)), 0)
    const bestGamePct = games
      .filter((g) => g.totalQuestions >= 3)
      .reduce((m, g) => Math.max(m, Math.round((g.correct / g.totalQuestions) * 100)), 0)

    return NextResponse.json({
      xp,
      level,
      streak,
      totalReviews,
      reviewedToday,
      heatmap,
      forecast,
      weakCards,
      calibration,
      gamesPlayed: games.length,
      attempts,
      games,
      badges: {
        totalReviews,
        streak,
        bestDay,
        topicsCount,
        questionsCount,
        notesCount,
        masteredCount,
        gamesPlayed: games.length,
        bestMockPct,
        bestGamePct,
        explainCount,
      },
    })
  } catch (e) {
    console.error('insights error', e)
    return NextResponse.json({ error: 'Failed to load insights' }, { status: 500 })
  }
}
