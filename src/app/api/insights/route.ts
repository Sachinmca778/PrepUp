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

// GET — everything the Insights tab needs
export async function GET() {
  try {
    const now = new Date()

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
    ] = await Promise.all([
      getXp(),
      db.studyLog.findMany(),
      db.progress.findMany({ include: { question: { include: { topic: { select: { name: true, color: true } } } } } }),
      db.quizAttempt.findMany({ orderBy: { createdAt: 'desc' }, take: 8 }),
      db.gameResult.findMany({ orderBy: { createdAt: 'desc' }, take: 8 }),
      db.topic.count(),
      db.question.count(),
      db.note.count(),
      db.reviewLog.findMany({ where: { confidence: { not: null } }, select: { confidence: true, recalled: true } }),
    ])

    const level = levelFromXp(xp)

    // ---- heatmap: last 84 days (12 weeks) ----
    const logMap = new Map(logs.map((l) => [l.date, l.reviewed]))
    const heatmap: { date: string; count: number }[] = []
    for (let i = 83; i >= 0; i--) {
      const d = new Date(now)
      d.setDate(d.getDate() - i)
      const ds = fmtDate(d)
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

    // ---- badges context ----
    const today = fmtDate(now)
    const reviewedToday = logMap.get(today) ?? 0
    let streak = 0
    const d = new Date(now)
    if (reviewedToday === 0) d.setDate(d.getDate() - 1)
    while ((logMap.get(fmtDate(d)) ?? 0) > 0) {
      streak++
      d.setDate(d.getDate() - 1)
    }

    const bestDay = logs.reduce((m, l) => Math.max(m, l.reviewed), 0)
    const totalReviews = logs.reduce((s, l) => s + l.reviewed, 0)
    const masteredCount = progresses.filter((p) => p.box >= 5).length
    const explainCount = await db.reviewLog.count({ where: { explained: true } })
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
