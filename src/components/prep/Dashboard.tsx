'use client'

import { motion } from 'framer-motion'
import {
  BookCheck,
  RotateCcw,
  Flame,
  Zap,
  Trophy,
  TrendingUp,
  Clock,
  AlertTriangle,
  Plus,
  Upload,
  Gamepad2,
  BarChart3,
  Sparkles,
  Crosshair,
  ListChecks,
  Filter,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { colorStyle, topicIcon } from './helpers'
import DailyChallenge from './DailyChallenge'
import ExamCountdown from './ExamCountdown'
import ReadinessCard from './ReadinessCard'
import TodayPlanCard from './TodayPlanCard'
import type { Stats } from './types'

export default function Dashboard({
  stats,
  onGoTo,
  drillWeak = false,
  onDrillChange,
  myTopicIds = null,
  visibleTopicsCount,
  totalTopicsCount,
  onOpenMyTopics,
}: {
  stats: Stats | null
  onGoTo: (tab: string, topicId?: number, opts?: { drillWeak?: boolean }) => void
  drillWeak?: boolean
  onDrillChange?: (v: boolean) => void
  myTopicIds?: number[] | null
  visibleTopicsCount?: number
  totalTopicsCount?: number
  onOpenMyTopics?: () => void
}) {
  if (!stats) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-28 rounded-xl bg-muted animate-pulse" />
        ))}
      </div>
    )
  }

  const goalPct = Math.min(100, stats.dailyGoal > 0 ? Math.round((stats.reviewedToday / stats.dailyGoal) * 100) : 0)

  // onboarding for brand new users
  if (stats.totalQuestions === 0) {
    return (
      <div className="max-w-2xl mx-auto rounded-2xl border bg-card p-6 sm:p-10 text-center">
        <p className="text-5xl mb-4">🚀</p>
        <h2 className="text-xl font-bold mb-2">Welcome! Let&apos;s set up your prep</h2>
        <p className="text-sm text-muted-foreground mb-8">
          3 steps and you are ready — your topics, your questions, smart revision.
        </p>
        <div className="grid gap-3 text-left mb-8">
          {[
            { n: 1, t: 'Create a topic', d: 'Java, SQL, React, company-specific — anything', tab: 'topics' },
            { n: 2, t: 'Add questions', d: 'One by one, or bulk paste in minutes', tab: 'questions' },
            { n: 3, t: 'Study daily', d: 'Smart Study shows only what you need today', tab: 'study' },
          ].map((s) => (
            <button
              key={s.n}
              onClick={() => onGoTo(s.tab)}
              className="flex items-center gap-4 rounded-xl border p-4 hover:border-emerald-400 transition-colors text-left"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white font-bold">
                {s.n}
              </span>
              <span>
                <span className="block font-semibold text-sm">{s.t}</span>
                <span className="block text-xs text-muted-foreground">{s.d}</span>
              </span>
            </button>
          ))}
        </div>
        <Button onClick={() => onGoTo('topics')} className="bg-emerald-600 hover:bg-emerald-700">
          <Plus className="h-4 w-4 mr-1.5" /> Create your first topic
        </Button>
      </div>
    )
  }

  const statCards = [
    {
      label: stats.level ? `Level ${stats.level.level} · ${stats.level.title}` : 'Level 1',
      value: `${stats.xp ?? 0} XP`,
      icon: Sparkles,
      cls: 'from-amber-500 to-orange-600',
      onClick: () => onGoTo('insights'),
    },
    {
      label: 'Learned',
      value: stats.learned,
      icon: BookCheck,
      cls: 'from-emerald-600 to-teal-600',
    },
    {
      label: 'Due Today',
      value: stats.dueToday,
      icon: RotateCcw,
      cls: 'from-amber-500 to-orange-600',
      onClick: () => onGoTo('study'),
    },
    {
      label: 'Day Streak',
      value: stats.streak > 0 ? `${stats.streak} 🔥` : '0',
      icon: Flame,
      cls: 'from-rose-500 to-red-600',
    },
  ]

  const maxActivity = Math.max(1, ...stats.last7.map((d) => d.reviewed))
  const totalWrong = stats.topics.reduce((sum, t) => sum + (t.wrong ?? 0), 0)
  const startDrill = () => {
    onDrillChange?.(true)
    onGoTo('study', undefined, { drillWeak: true })
  }

  return (
    <div className="space-y-6">
      {/* Daily goal banner */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl bg-gradient-to-br from-emerald-600 via-green-600 to-teal-700 p-5 sm:p-6 text-white"
      >
        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          <div className="flex-1">
            <p className="text-emerald-50/90 text-sm font-medium mb-1">Today&apos;s goal</p>
            <h2 className="text-xl sm:text-2xl font-bold mb-3">
              {stats.reviewedToday >= stats.dailyGoal
                ? 'Daily goal complete! 🎉'
                : `${stats.dailyGoal - stats.reviewedToday} more to hit today's goal`}
            </h2>
            <div className="max-w-md">
              <div className="flex justify-between text-xs mb-1.5 font-medium">
                <span>
                  {stats.reviewedToday} / {stats.dailyGoal} cards
                </span>
                <span>{goalPct}%</span>
              </div>
              <div className="h-2.5 rounded-full bg-white/20 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${goalPct}%` }}
                  transition={{ duration: 0.7 }}
                  className="h-full rounded-full bg-white"
                />
              </div>
            </div>
          </div>
          <Button
            onClick={() => onGoTo('study')}
            className="bg-white text-emerald-700 hover:bg-emerald-50 h-11 px-6 shrink-0"
          >
            <Zap className="h-4 w-4 mr-2" /> Smart Study
          </Button>
        </div>
      </motion.div>

      {/* My Study Track Banner */}
      {onOpenMyTopics && (
        <div className="rounded-xl border bg-card px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs sm:text-sm min-w-0">
            <Filter className="h-4 w-4 text-emerald-600 shrink-0" />
            {myTopicIds ? (
              <span className="truncate">
                <strong>My Study Track:</strong> Sirf aapke{' '}
                <strong className="text-emerald-600 dark:text-emerald-400">
                  {visibleTopicsCount ?? myTopicIds.length}
                </strong>
                {totalTopicsCount ? ` / ${totalTopicsCount}` : ''} selected topics active hain
              </span>
            ) : (
              <span className="text-muted-foreground truncate">
                Sabhi topics dikh rahe hain — apna role (Software / QA / DevOps) ya topics choose karein
              </span>
            )}
          </div>
          <Button
            size="sm"
            variant={myTopicIds ? 'outline' : 'default'}
            onClick={onOpenMyTopics}
            className={`h-8 text-xs shrink-0 ${
              myTopicIds ? 'border-emerald-300 text-emerald-700 dark:text-emerald-300' : 'bg-emerald-600 hover:bg-emerald-500 text-white'
            }`}
          >
            <Plus className="h-3.5 w-3.5 mr-1" />
            {myTopicIds ? 'Add / Edit My Topics' : 'Select My Topics'}
          </Button>
        </div>
      )}

      {/* Interview readiness */}
      <ReadinessCard stats={stats} onGoTo={onGoTo} />

      {/* Daily challenge + exam countdown + today's plan */}
      <div className="grid lg:grid-cols-3 gap-4 sm:gap-6">
        <div className="lg:col-span-2">
          <DailyChallenge
            key={myTopicIds ? myTopicIds.join(',') : 'all'}
            onFinished={() => window.dispatchEvent(new Event('preppup-refresh'))}
          />
        </div>
        <div className="space-y-4 sm:space-y-6">
          <ExamCountdown stats={stats} />
          <TodayPlanCard onOpenPlanner={() => onGoTo('planner')} />
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {statCards.map((s, i) => (
          <motion.button
            key={s.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            onClick={s.onClick}
            className={s.onClick ? 'text-left' : 'text-left cursor-default'}
          >
            <Card className="border-border/80">
              <CardContent className="p-4 sm:p-5">
                <div className={`inline-flex p-2 rounded-lg bg-gradient-to-br ${s.cls} text-white mb-3`}>
                  <s.icon className="h-4 w-4 sm:h-5 sm:w-5" />
                </div>
                <p className="text-xl sm:text-2xl font-bold">{s.value}</p>
                <p className="text-xs sm:text-sm text-muted-foreground">{s.label}</p>
              </CardContent>
            </Card>
          </motion.button>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Topic progress */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <TrendingUp className="h-4 w-4 text-emerald-600" />
              Topics
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {stats.topics.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-4">No topics yet</p>
            )}
            {stats.topics.map((t) => {
              const tp = t.total > 0 ? Math.round((t.learned / t.total) * 100) : 0
              return (
                <button
                  key={t.id}
                  onClick={() => onGoTo('questions', t.id)}
                  className="w-full text-left group"
                >
                  <div className="flex items-center justify-between text-sm mb-1.5">
                    <span className="font-medium group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors flex items-center gap-2">
                      {(() => {
                        const I = topicIcon(t.icon)
                        return <I className="h-3.5 w-3.5" style={{ color: undefined }} />
                      })()}
                      {t.name}
                    </span>
                    <span className="text-muted-foreground text-xs">
                      {t.learned}/{t.total}
                      {t.due > 0 && <span className="text-amber-600 ml-2">· {t.due} due</span>}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-muted overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${tp}%` }}
                      className={`h-full rounded-full ${colorStyle(t.color).dot}`}
                    />
                  </div>
                </button>
              )
            })}
          </CardContent>
        </Card>

        {/* Right column: weak areas + activity */}
        <div className="space-y-4 sm:space-y-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <AlertTriangle className="h-4 w-4 text-amber-500" />
                Weak Areas
              </CardTitle>
            </CardHeader>
            <CardContent>
              {stats.weakTopics.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-2">
                  Nothing weak yet — study more to find out 😄
                </p>
              ) : (
                <div className="space-y-3">
                  {stats.weakTopics.map((w) => (
                    <button
                      key={w.name}
                      onClick={() => onGoTo('questions')}
                      className="w-full flex items-center justify-between rounded-lg border p-3 hover:border-amber-400 transition-colors text-left"
                    >
                      <div>
                        <p className="text-sm font-semibold">{w.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {w.wrong} wrong · {w.revise} to revise
                        </p>
                      </div>
                      <span className="text-amber-600 font-bold text-lg">
                        {w.wrong + w.revise}
                      </span>
                    </button>
                  ))}
                  {totalWrong > 0 && (
                    <Button
                      onClick={startDrill}
                      className={`w-full text-white ${drillWeak ? 'bg-rose-600 hover:bg-rose-700' : 'bg-gradient-to-r from-rose-500 to-orange-600 hover:opacity-90'}`}
                    >
                      <Crosshair className="h-4 w-4 mr-2" />
                      {drillWeak ? 'Drill active — open it' : 'Drill weak cards now'}
                    </Button>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <Flame className="h-4 w-4 text-rose-500" />
                Last 7 Days
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-end justify-between gap-2 h-24">
                {stats.last7.map((d) => (
                  <div key={d.date} className="flex-1 flex flex-col items-center gap-1">
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${Math.max(4, (d.reviewed / maxActivity) * 100)}%` }}
                      className={`w-full rounded-t ${
                        d.reviewed > 0 ? 'bg-gradient-to-t from-emerald-600 to-teal-500' : 'bg-muted'
                      }`}
                      style={{ minHeight: 4 }}
                    />
                    <span className="text-[10px] text-muted-foreground">{d.date}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Recent tests */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Trophy className="h-4 w-4 text-amber-500" />
            Recent Tests
            {stats.bestScore > 0 && (
              <span className="text-xs font-normal text-muted-foreground ml-auto">
                Best: {stats.bestScore}%
              </span>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {stats.attempts.length === 0 ? (
            <div className="text-center py-6">
              <Clock className="h-8 w-8 text-muted-foreground/50 mx-auto mb-3" />
              <p className="text-sm text-muted-foreground mb-3">No tests yet</p>
              <Button variant="outline" size="sm" onClick={() => onGoTo('games')}>
                Try a practice game
              </Button>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-3">
              {stats.attempts.slice(0, 4).map((a) => {
                const p = a.totalQuestions > 0 ? Math.round((a.correct / a.totalQuestions) * 100) : 0
                return (
                  <div key={a.id} className="flex items-center justify-between rounded-lg border p-3">
                    <div>
                      <p className="text-sm font-semibold">
                        {a.correct}/{a.totalQuestions} correct
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {Math.floor(a.timeTakenSec / 60)}m {a.timeTakenSec % 60}s ·{' '}
                        {new Date(a.createdAt).toLocaleDateString('en-IN')}
                      </p>
                    </div>
                    <span
                      className={`text-lg font-bold ${p >= 80 ? 'text-emerald-600' : p >= 50 ? 'text-amber-600' : 'text-rose-600'}`}
                    >
                      {p}%
                    </span>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* quick actions */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <button
          onClick={() => onGoTo('mcq')}
          className="flex items-center gap-2.5 rounded-xl border-2 border-teal-500/50 bg-teal-50/50 dark:bg-teal-950/20 p-4 hover:border-teal-500 transition-colors"
        >
          <ListChecks className="h-5 w-5 text-teal-600" />
          <span className="text-sm font-semibold">MCQ Test</span>
        </button>
        <button
          onClick={() => onGoTo('questions')}
          className="flex items-center gap-2.5 rounded-xl border p-4 hover:border-emerald-400 transition-colors"
        >
          <Plus className="h-5 w-5 text-emerald-600" />
          <span className="text-sm font-medium">Add Q&amp;A</span>
        </button>
        <button
          onClick={() => onGoTo('questions')}
          className="flex items-center gap-2.5 rounded-xl border p-4 hover:border-emerald-400 transition-colors"
        >
          <Upload className="h-5 w-5 text-teal-600" />
          <span className="text-sm font-medium">Import</span>
        </button>
        <button
          onClick={() => onGoTo('cards')}
          className="flex items-center gap-2.5 rounded-xl border p-4 hover:border-emerald-400 transition-colors"
        >
          <Zap className="h-5 w-5 text-amber-600" />
          <span className="text-sm font-medium">Flashcards</span>
        </button>
        <button
          onClick={() => onGoTo('games')}
          className="flex items-center gap-2.5 rounded-xl border p-4 hover:border-emerald-400 transition-colors"
        >
          <Gamepad2 className="h-5 w-5 text-cyan-600" />
          <span className="text-sm font-medium">Games</span>
        </button>
        <button
          onClick={() => onGoTo('insights')}
          className="flex items-center gap-2.5 rounded-xl border p-4 hover:border-emerald-400 transition-colors"
        >
          <BarChart3 className="h-5 w-5 text-violet-600" />
          <span className="text-sm font-medium">Insights</span>
        </button>
      </div>
    </div>
  )
}
