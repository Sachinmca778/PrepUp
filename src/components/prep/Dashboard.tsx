'use client'

import { motion } from 'framer-motion'
import {
  BookCheck,
  RotateCcw,
  Bookmark,
  StickyNote,
  Trophy,
  Target,
  Sparkles,
  TrendingUp,
  Clock,
  GraduationCap,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import type { Stats, Topic } from './types'

export default function Dashboard({
  stats,
  topics,
  onGoToQuestions,
  onGoToQuiz,
}: {
  stats: Stats | null
  topics: Topic[]
  onGoToQuestions: (topicSlug?: string) => void
  onGoToQuiz: () => void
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

  const pct = stats.totalQuestions > 0 ? Math.round((stats.learned / stats.totalQuestions) * 100) : 0

  const statCards = [
    {
      label: 'Total Questions',
      value: stats.totalQuestions,
      icon: Target,
      cls: 'from-emerald-500 to-green-600',
    },
    {
      label: 'Learned',
      value: stats.learned,
      icon: BookCheck,
      cls: 'from-emerald-600 to-teal-600',
    },
    {
      label: 'Need Revision',
      value: stats.revise,
      icon: RotateCcw,
      cls: 'from-amber-500 to-orange-600',
    },
    {
      label: 'Best Quiz Score',
      value: `${stats.bestScore}%`,
      icon: Trophy,
      cls: 'from-rose-500 to-red-600',
    },
  ]

  return (
    <div className="space-y-6">
      {/* Motivation banner */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl bg-gradient-to-br from-emerald-600 via-green-600 to-teal-700 p-5 sm:p-7 text-white relative overflow-hidden"
      >
        <div className="absolute -right-6 -top-6 opacity-10">
          <GraduationCap className="h-40 w-40" />
        </div>
        <h2 className="text-lg sm:text-2xl font-bold mb-1.5">
          {pct === 0
            ? 'Preparation shuru karein! 🚀'
            : pct < 50
              ? 'Shuruat badhiya hai, continue karo! 💪'
              : pct < 100
                ? 'Bahut badhiya! Almost there 🎯'
                : 'Champion! Sab complete 🏆'}
        </h2>
        <p className="text-emerald-50/90 text-sm">
          Aapne {stats.learned}/{stats.totalQuestions} questions master kiye hain. Roz thoda-thoda
          karo — interview mein confidence full hoga.
        </p>
        <div className="mt-4 max-w-md">
          <div className="flex justify-between text-xs mb-1.5 font-medium">
            <span>Overall Progress</span>
            <span>{pct}%</span>
          </div>
          <div className="h-2.5 rounded-full bg-white/20 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${pct}%` }}
              transition={{ duration: 0.8 }}
              className="h-full rounded-full bg-white"
            />
          </div>
        </div>
      </motion.div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {statCards.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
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
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Topic-wise progress */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <TrendingUp className="h-4 w-4 text-emerald-600" />
              Topic-wise Progress
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {topics.map((t) => {
              const tp = t.totalQuestions > 0 ? Math.round((t.learned / t.totalQuestions) * 100) : 0
              return (
                <button
                  key={t.slug}
                  onClick={() => onGoToQuestions(t.slug)}
                  className="w-full text-left group"
                >
                  <div className="flex items-center justify-between text-sm mb-1.5">
                    <span className="font-medium group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                      {t.name}
                    </span>
                    <span className="text-muted-foreground text-xs">
                      {t.learned}/{t.totalQuestions}
                    </span>
                  </div>
                  <Progress value={tp} className="h-2 [&>div]:bg-emerald-600" />
                </button>
              )
            })}
          </CardContent>
        </Card>

        {/* Recent quiz attempts */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <Sparkles className="h-4 w-4 text-amber-500" />
              Recent Mock Interviews
            </CardTitle>
          </CardHeader>
          <CardContent>
            {stats.attempts.length === 0 ? (
              <div className="text-center py-8">
                <Clock className="h-8 w-8 text-muted-foreground/50 mx-auto mb-3" />
                <p className="text-sm text-muted-foreground mb-4">
                  Abhi tak koi mock interview nahi. Try karo!
                </p>
                <button
                  onClick={onGoToQuiz}
                  className="text-sm font-medium text-emerald-600 dark:text-emerald-400 hover:underline"
                >
                  Mock Interview start karo →
                </button>
              </div>
            ) : (
              <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                {stats.attempts.map((a) => {
                  const ap = a.totalQuestions > 0 ? Math.round((a.correct / a.totalQuestions) * 100) : 0
                  return (
                    <div
                      key={a.id}
                      className="flex items-center justify-between rounded-lg border p-3"
                    >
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
                        className={`text-lg font-bold ${
                          ap >= 80
                            ? 'text-emerald-600'
                            : ap >= 50
                              ? 'text-amber-600'
                              : 'text-rose-600'
                        }`}
                      >
                        {ap}%
                      </span>
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick stats row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <div className="flex items-center gap-3 rounded-xl border p-4">
          <Bookmark className="h-5 w-5 text-zinc-500" />
          <div>
            <p className="font-bold">{stats.bookmark}</p>
            <p className="text-xs text-muted-foreground">Bookmarked</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-xl border p-4">
          <StickyNote className="h-5 w-5 text-amber-500" />
          <div>
            <p className="font-bold">{stats.notesCount}</p>
            <p className="text-xs text-muted-foreground">My Notes</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-xl border p-4 col-span-2 sm:col-span-1">
          <Sparkles className="h-5 w-5 text-violet-500" />
          <div>
            <p className="font-bold">{stats.customCount}</p>
            <p className="text-xs text-muted-foreground">Custom Questions</p>
          </div>
        </div>
      </div>
    </div>
  )
}
