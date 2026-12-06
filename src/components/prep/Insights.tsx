'use client'

import { useCallback, useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  Loader2,
  RefreshCw,
  Flame,
  Activity,
  CalendarDays,
  AlertTriangle,
  Target,
  Trophy,
  Gamepad2,
  Lock,
  BarChart3,
  Crosshair,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { evaluateBadges, BADGES } from '@/lib/gamification'
import { readSessionCache, writeSessionCache } from '@/lib/client-cache'
import { colorStyle } from './helpers'
import type { InsightsData } from './types'

function heatColor(count: number): string {
  if (count === 0) return 'bg-muted'
  if (count <= 3) return 'bg-emerald-200 dark:bg-emerald-900'
  if (count <= 7) return 'bg-emerald-400 dark:bg-emerald-700'
  if (count <= 14) return 'bg-emerald-500 dark:bg-emerald-600'
  return 'bg-emerald-700 dark:bg-emerald-400'
}

const GAME_LABELS: Record<string, string> = {
  CLOZE: '🧩 Fill Blanks',
  MATCH: '🔗 Match Pairs',
  SPEED: '⚡ Speed Round',
}

export default function Insights({
  onGoTo,
  drillWeak = false,
  onDrillChange,
}: {
  onGoTo: (tab: string, topicId?: number, opts?: { drillWeak?: boolean }) => void
  drillWeak?: boolean
  onDrillChange?: (v: boolean) => void
}) {
  const [data, setData] = useState<InsightsData | null>(() => readSessionCache<InsightsData>('prepup_cache_insights'))
  const [loading, setLoading] = useState(() => !readSessionCache<InsightsData>('prepup_cache_insights'))

  const load = useCallback(async () => {
    try {
      const res = await fetch('/api/insights')
      if (!res.ok) throw new Error()
      const json = (await res.json()) as InsightsData
      setData(json)
      writeSessionCache('prepup_cache_insights', json)
    } catch {
      /* silent */
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  if (loading && !data) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
      </div>
    )
  }
  if (!data) {
    return (
      <div className="text-center py-16 rounded-xl border border-dashed">
        <p className="text-4xl mb-3">📊</p>
        <p className="font-medium mb-2">Could not load insights</p>
        <Button onClick={load} variant="outline" size="sm">
          <RefreshCw className="h-4 w-4 mr-1.5" /> Retry
        </Button>
      </div>
    )
  }

  const badgeEval = evaluateBadges(data.badges)
  const maxForecast = Math.max(1, ...data.forecast.map((f) => f.count))
  const weeks: { date: string; count: number }[][] = []
  for (let i = 0; i < data.heatmap.length; i += 7) {
    weeks.push(data.heatmap.slice(i, i + 7))
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="font-bold text-lg flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-emerald-600" />
            Insights
          </h2>
          <p className="text-sm text-muted-foreground">
            Your learning patterns — what to fix before the real interview.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={load} disabled={loading}>
          <RefreshCw className={`h-4 w-4 mr-1.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
        </Button>
      </div>

      {/* Level + streak row */}
      <div className="grid sm:grid-cols-3 gap-4">
        <Card className="sm:col-span-1 bg-gradient-to-br from-amber-500 to-orange-600 border-0 text-white">
          <CardContent className="p-5">
            <p className="text-amber-50/90 text-xs font-medium uppercase tracking-wider">Level</p>
            <p className="text-3xl font-bold mt-1">
              {data.level.level}{' '}
              <span className="text-sm font-medium opacity-90">{data.level.title}</span>
            </p>
            <div className="mt-3">
              <div className="flex justify-between text-[11px] mb-1 opacity-90">
                <span>{data.xp} XP</span>
                <span>next: {data.level.next}</span>
              </div>
              <div className="h-2 rounded-full bg-white/25 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${data.level.progress}%` }}
                  className="h-full rounded-full bg-white"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 flex items-center gap-4">
            <div className="inline-flex p-3 rounded-xl bg-gradient-to-br from-rose-500 to-red-600 text-white">
              <Flame className="h-6 w-6" />
            </div>
            <div>
              <p className="text-2xl font-bold">{data.streak} day{data.streak === 1 ? '' : 's'}</p>
              <p className="text-xs text-muted-foreground">Current study streak</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 flex items-center gap-4">
            <div className="inline-flex p-3 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white">
              <Activity className="h-6 w-6" />
            </div>
            <div>
              <p className="text-2xl font-bold">{data.totalReviews}</p>
              <p className="text-xs text-muted-foreground">Total reviews · {data.reviewedToday} today</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Heatmap */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <CalendarDays className="h-4 w-4 text-emerald-600" />
            Study Heatmap
            <span className="ml-auto text-xs font-normal text-muted-foreground">last 12 weeks</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-[3px] overflow-x-auto pb-2">
            {weeks.map((week, wi) => (
              <div key={wi} className="flex flex-col gap-[3px]">
                {week.map((day) => (
                  <div
                    key={day.date}
                    title={`${day.date}: ${day.count} review${day.count === 1 ? '' : 's'}`}
                    className={`h-3.5 w-3.5 rounded-[3px] ${heatColor(day.count)} shrink-0`}
                  />
                ))}
              </div>
            ))}
          </div>
          <div className="flex items-center gap-1.5 mt-3 text-[11px] text-muted-foreground">
            <span>Less</span>
            <span className="h-3 w-3 rounded-[3px] bg-muted" />
            <span className="h-3 w-3 rounded-[3px] bg-emerald-200 dark:bg-emerald-900" />
            <span className="h-3 w-3 rounded-[3px] bg-emerald-400 dark:bg-emerald-700" />
            <span className="h-3 w-3 rounded-[3px] bg-emerald-500 dark:bg-emerald-600" />
            <span className="h-3 w-3 rounded-[3px] bg-emerald-700 dark:bg-emerald-400" />
            <span>More</span>
          </div>
        </CardContent>
      </Card>

      <div className="grid lg:grid-cols-2 gap-4 sm:gap-5 min-w-0">
        {/* Due forecast */}
        <Card className="min-w-0">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <CalendarDays className="h-4 w-4 text-amber-500" />
              Review Forecast
              <span className="ml-auto text-xs font-normal text-muted-foreground">next 14 days</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-end justify-between gap-1 h-28">
              {data.forecast.map((f) => {
                const h = f.count > 0 ? Math.max(8, (f.count / maxForecast) * 100) : 3
                return (
                  <div key={f.date} className="flex-1 flex flex-col items-center gap-1 min-w-0">
                    <span className="text-[9px] text-muted-foreground leading-none">
                      {f.count > 0 ? f.count : ''}
                    </span>
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${h}%` }}
                      className={`w-full rounded-t ${
                        f.count > 0 ? 'bg-gradient-to-t from-amber-500 to-orange-400' : 'bg-muted'
                      }`}
                      style={{ minHeight: 3 }}
                      title={`${f.date}: ${f.count} due`}
                    />
                    <span className="text-[9px] text-muted-foreground leading-none">
                      {f.date.slice(8)}
                    </span>
                  </div>
                )
              })}
            </div>
            <p className="text-xs text-muted-foreground mt-3">
              Cards scheduled by spaced repetition — clear them daily to keep the pile flat.
            </p>
          </CardContent>
        </Card>

        {/* Calibration */}
        <Card className="min-w-0">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <Target className="h-4 w-4 text-violet-500" />
              Memory Calibration
            </CardTitle>
          </CardHeader>
          <CardContent>
            {data.calibration ? (
              <>
                <div className="flex items-end gap-3 mb-3">
                  <p className="text-4xl font-bold text-violet-600 dark:text-violet-400">
                    {data.calibration.pct}%
                  </p>
                  <p className="text-xs text-muted-foreground pb-1.5">
                    prediction accuracy over {data.calibration.total} rated cards
                  </p>
                </div>
                <div className="h-2.5 rounded-full bg-muted overflow-hidden mb-3">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${data.calibration.pct}%` }}
                    className="h-full rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded-lg border border-amber-200 dark:border-amber-900 bg-amber-50/60 dark:bg-amber-950/20 p-2.5">
                    <p className="font-bold text-amber-700 dark:text-amber-400">
                      {data.calibration.overconfident} overconfident
                    </p>
                    <p className="text-muted-foreground">thought you knew, but didn&apos;t</p>
                  </div>
                  <div className="rounded-lg border border-cyan-200 dark:border-cyan-900 bg-cyan-50/60 dark:bg-cyan-950/20 p-2.5">
                    <p className="font-bold text-cyan-700 dark:text-cyan-400">
                      {data.calibration.underconfident} underconfident
                    </p>
                    <p className="text-muted-foreground">knew it, but doubted yourself</p>
                  </div>
                </div>
              </>
            ) : (
              <div className="text-center py-6">
                <p className="text-3xl mb-2">🎯</p>
                <p className="text-sm font-medium mb-1">Not enough data yet</p>
                <p className="text-xs text-muted-foreground mb-3">
                  Use the confidence emojis in Smart Study — after 5 rated cards your calibration
                  appears here.
                </p>
                <Button variant="outline" size="sm" onClick={() => onGoTo('study')}>
                  Open Smart Study
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Weak cards */}
        <Card className="min-w-0">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <AlertTriangle className="h-4 w-4 text-amber-500" />
              Weakest Cards
              <Badge variant="secondary" className="ml-auto text-xs">
                {data.weakCards.length}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {data.weakCards.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">
                No wrong answers yet — play a game or study to find your weak spots.
              </p>
            ) : (
              <>
                {data.weakCards.map((w) => (
                  <div
                    key={w.questionId}
                    className="flex items-center gap-3 rounded-lg border p-3"
                  >
                    <span className={`h-2 w-2 rounded-full shrink-0 ${colorStyle(w.color).dot}`} />
                    <p className="text-sm flex-1 min-w-0 truncate" title={w.question}>
                      {w.question}
                    </p>
                    <Badge
                      variant="secondary"
                      className="text-xs text-rose-600 dark:text-rose-400 shrink-0"
                    >
                      {w.wrongCount}✗
                    </Badge>
                  </div>
                ))}
                <Button
                  onClick={() => {
                    onDrillChange?.(true)
                    onGoTo('study', undefined, { drillWeak: true })
                  }}
                  className={`w-full text-white ${drillWeak ? 'bg-rose-600 hover:bg-rose-700' : 'bg-gradient-to-r from-rose-500 to-orange-600 hover:opacity-90'}`}
                >
                  <Crosshair className="h-4 w-4 mr-2" />
                  {drillWeak ? 'Drill active — open it' : `Drill all ${data.weakCards.length} weak cards`}
                </Button>
              </>
            )}
          </CardContent>
        </Card>

        {/* Recent activity: games + tests */}
        <Card className="min-w-0">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <Gamepad2 className="h-4 w-4 text-cyan-500" />
              Recent Practice
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {data.games.length === 0 && data.attempts.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">
                No games or tests yet — try Fill the Blanks!
              </p>
            ) : (
              <>
                {data.games.slice(0, 4).map((g) => {
                  const pct = g.totalQuestions > 0 ? Math.round((g.correct / g.totalQuestions) * 100) : 0
                  return (
                    <div key={`g-${g.id}`} className="flex items-center justify-between rounded-lg border p-2.5 text-sm">
                      <span className="font-medium">{GAME_LABELS[g.game] ?? g.game}</span>
                      <span className="text-xs text-muted-foreground">
                        {g.correct}/{g.totalQuestions} ·{' '}
                        <span className={pct >= 70 ? 'text-emerald-600 font-semibold' : 'text-amber-600'}>
                          {pct}%
                        </span>{' '}
                        · +{g.xpEarned} XP
                      </span>
                    </div>
                  )
                })}
                {data.attempts.slice(0, 4).map((a) => {
                  const pct = a.totalQuestions > 0 ? Math.round((a.correct / a.totalQuestions) * 100) : 0
                  return (
                    <div key={`a-${a.id}`} className="flex items-center justify-between rounded-lg border p-2.5 text-sm">
                      <span className="font-medium">🎯 Mock Test</span>
                      <span className="text-xs text-muted-foreground">
                        {a.correct}/{a.totalQuestions} ·{' '}
                        <span className={pct >= 70 ? 'text-emerald-600 font-semibold' : 'text-amber-600'}>
                          {pct}%
                        </span>
                      </span>
                    </div>
                  )
                })}
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Badges */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Trophy className="h-4 w-4 text-amber-500" />
            Achievements
            <span className="ml-auto text-xs font-normal text-muted-foreground">
              {badgeEval.unlocked.length}/{BADGES.length} unlocked
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {BADGES.map((b, i) => {
              const unlocked = badgeEval.unlocked.includes(b.id)
              return (
                <motion.div
                  key={b.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.03 }}
                  className={`rounded-xl border p-3.5 text-center ${
                    unlocked
                      ? 'border-amber-300 dark:border-amber-800 bg-gradient-to-b from-amber-50 to-orange-50 dark:from-amber-950/40 dark:to-orange-950/30'
                      : 'border-border bg-muted/40 opacity-70'
                  }`}
                >
                  <p className={`text-2xl mb-1 ${unlocked ? '' : 'grayscale opacity-50'}`}>
                    {unlocked ? b.icon : <Lock className="h-6 w-6 mx-auto text-muted-foreground" />}
                  </p>
                  <p className={`text-xs font-bold ${unlocked ? 'text-amber-700 dark:text-amber-400' : 'text-muted-foreground'}`}>
                    {b.name}
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-0.5 leading-snug">
                    {b.description}
                  </p>
                </motion.div>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
