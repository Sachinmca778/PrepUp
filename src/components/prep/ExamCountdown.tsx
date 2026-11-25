'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { CalendarClock, Target, TrendingUp } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { Stats } from './types'

function daysUntil(dateStr: string): number | null {
  if (!dateStr) return null
  const [y, m, d] = dateStr.split('-').map(Number)
  if (!y || !m || !d) return null
  const target = new Date(y, m - 1, d)
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const diff = Math.round((target.getTime() - today.getTime()) / (24 * 60 * 60 * 1000))
  return diff
}

export default function ExamCountdown({ stats }: { stats: Stats }) {
  const [examDate, setExamDate] = useState('')

  useEffect(() => {
    fetch('/api/settings')
      .then((r) => r.json())
      .then((d) => setExamDate(d.examDate ?? ''))
      .catch(() => {})
  }, [])

  const days = daysUntil(examDate)
  if (days === null) return null

  const remaining = Math.max(0, stats.totalQuestions - stats.learned)
  const perDay = days > 0 ? Math.ceil(remaining / days) : remaining
  const onTrack = days > 0 && perDay <= Math.max(1, stats.dailyGoal)
  const pct = Math.min(100, Math.round((stats.learned / Math.max(stats.totalQuestions, 1)) * 100))

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`rounded-2xl border-2 p-5 ${
        days < 0
          ? 'border-zinc-300 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/40'
          : days <= 7
            ? 'border-rose-300 dark:border-rose-900 bg-rose-50/60 dark:bg-rose-950/20'
            : onTrack
              ? 'border-emerald-300 dark:border-emerald-900 bg-emerald-50/60 dark:bg-emerald-950/20'
              : 'border-amber-300 dark:border-amber-900 bg-amber-50/60 dark:bg-amber-950/20'
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
            <CalendarClock className="h-3.5 w-3.5" />
            Exam countdown
          </p>
          {days < 0 ? (
            <p className="mt-2 text-sm text-muted-foreground">
              Exam date passed — update it in Settings to start a new countdown.
            </p>
          ) : (
            <>
              <p className="mt-1.5 text-3xl font-bold">
                {days === 0 ? 'TODAY' : `${days} day${days === 1 ? '' : 's'}`}
                <span className="text-sm font-medium text-muted-foreground ml-2">
                  {days <= 7 ? '— final week!' : 'to go'}
                </span>
              </p>
              <div className="mt-3 space-y-2 text-sm">
                <p className="flex items-center gap-2">
                  <Target className="h-4 w-4 text-muted-foreground shrink-0" />
                  <span>
                    <strong>{remaining}</strong> cards not yet learned · need{' '}
                    <strong>~{perDay}/day</strong> to cover everything
                  </span>
                </p>
                <p className="flex items-center gap-2">
                  <TrendingUp
                    className={`h-4 w-4 shrink-0 ${onTrack ? 'text-emerald-600' : 'text-amber-600'}`}
                  />
                  <span
                    className={onTrack ? 'text-emerald-700 dark:text-emerald-300 font-medium' : 'text-amber-700 dark:text-amber-300 font-medium'}
                  >
                    {onTrack
                      ? `On track — your goal of ${stats.dailyGoal}/day is enough`
                      : `Behind pace — raise daily goal above ${perDay} in Settings`}
                  </span>
                </p>
              </div>
              <div className="mt-3 h-2 rounded-full bg-white/60 dark:bg-black/20 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${pct}%` }}
                  transition={{ duration: 0.7 }}
                  className={`h-full rounded-full ${onTrack ? 'bg-emerald-600' : 'bg-amber-600'}`}
                />
              </div>
              <p className="mt-1.5 text-[11px] text-muted-foreground">
                {pct}% of your bank learned
              </p>
            </>
          )}
        </div>
      </div>
    </motion.div>
  )
}
