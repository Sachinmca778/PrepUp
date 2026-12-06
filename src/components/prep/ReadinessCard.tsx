'use client'

import { motion } from 'framer-motion'
import { Crosshair, BookCheck, Trophy, Flame, Compass } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import type { Stats } from './types'

/**
 * Interview Readiness Score — one honest number that tells you how prepared
 * you are, built from four signals you can actually improve:
 *   Mastery      (40%)  — share of questions marked Learned
 *   Mock tests   (25%)  — your best practice-test score
 *   Coverage     (20%)  — share of the bank you have studied at least once
 *   Consistency  (15%)  — current daily streak (14 days = full marks)
 */

function readiness(stats: Stats) {
  const total = stats.totalQuestions
  if (total === 0) return null

  const mastery = stats.learned / total
  const coverage = (total - stats.freshCount) / total
  const mock = stats.bestScore > 0 ? stats.bestScore / 100 : 0
  const consistency = Math.min(1, stats.streak / 14)

  const score = Math.round(
    100 * (0.4 * mastery + 0.25 * mock + 0.2 * coverage + 0.15 * consistency)
  )
  return { score, mastery, coverage, mock, consistency }
}

function bandFor(score: number) {
  if (score >= 90) return { label: 'Interview ready', color: 'text-emerald-600 dark:text-emerald-400', ring: 'stroke-emerald-500', bar: 'bg-emerald-500', tip: 'Keep revising daily so it stays this way.' }
  if (score >= 75) return { label: 'Almost ready', color: 'text-violet-600 dark:text-violet-400', ring: 'stroke-violet-500', bar: 'bg-violet-500', tip: 'Polish weak areas and take one more mock test.' }
  if (score >= 50) return { label: 'On track', color: 'text-sky-600 dark:text-sky-400', ring: 'stroke-sky-500', bar: 'bg-sky-500', tip: 'Halfway there — consistency will compound fast now.' }
  if (score >= 25) return { label: 'Warming up', color: 'text-amber-600 dark:text-amber-400', ring: 'stroke-amber-500', bar: 'bg-amber-500', tip: 'A few focused sessions a day will move this quickly.' }
  return { label: 'Just started', color: 'text-rose-600 dark:text-rose-400', ring: 'stroke-rose-500', bar: 'bg-rose-500', tip: 'Start with Smart Study — small steps, every day.' }
}

export default function ReadinessCard({
  stats,
  onGoTo,
}: {
  stats: Stats
  onGoTo: (tab: string, topicId?: number, opts?: { drillWeak?: boolean }) => void
}) {
  const r = readiness(stats)
  if (!r) return null

  const band = bandFor(r.score)
  const R = 44
  const C = 2 * Math.PI * R

  const factors = [
    { label: 'Mastery (learned)', icon: BookCheck, pct: Math.round(r.mastery * 100), weight: '40%', bar: 'bg-emerald-500' },
    { label: 'Best mock score', icon: Trophy, pct: Math.round(r.mock * 100), weight: '25%', bar: 'bg-violet-500' },
    { label: 'Coverage (studied once)', icon: Compass, pct: Math.round(r.coverage * 100), weight: '20%', bar: 'bg-sky-500' },
    { label: `Consistency (${stats.streak}d study streak · 14d = 100%)`, icon: Flame, pct: Math.round(r.consistency * 100), weight: '15%', bar: 'bg-rose-500' },
  ]

  // next best action
  let action: { text: string; label: string; onClick: () => void } | null = null
  if (stats.freshCount > 0 && r.coverage < 0.75) {
    action = {
      text: `${stats.freshCount} question${stats.freshCount > 1 ? 's' : ''} never studied`,
      label: 'Study now',
      onClick: () => onGoTo('study'),
    }
  } else if (stats.bestScore === 0 || r.mock < 0.7) {
    action = {
      text: stats.bestScore === 0 ? 'No mock test taken yet' : `Best mock is ${stats.bestScore}%`,
      label: 'Take a mock',
      onClick: () => onGoTo('games'),
    }
  } else if (stats.learned < stats.totalQuestions) {
    action = {
      text: `${stats.totalQuestions - stats.learned} questions still not mastered`,
      label: 'Review them',
      onClick: () => onGoTo('questions'),
    }
  }

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
      <Card className="overflow-hidden border-border/80">
        <CardContent className="p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row gap-6 sm:gap-8">
            {/* Ring */}
            <div className="flex items-center gap-5 shrink-0 mx-auto sm:mx-0">
              <div className="relative h-[116px] w-[116px]">
                <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
                  <circle cx="50" cy="50" r={R} fill="none" strokeWidth="9" className="stroke-muted" />
                  <motion.circle
                    cx="50"
                    cy="50"
                    r={R}
                    fill="none"
                    strokeWidth="9"
                    strokeLinecap="round"
                    strokeDasharray={C}
                    initial={{ strokeDashoffset: C }}
                    animate={{ strokeDashoffset: C - (C * r.score) / 100 }}
                    transition={{ duration: 1, ease: 'easeOut' }}
                    className={band.ring}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-extrabold tabular-nums">{r.score}%</span>
                  <span className="text-[10px] uppercase tracking-wide text-muted-foreground">ready</span>
                </div>
              </div>
              <div className="sm:hidden">
                <p className="text-xs uppercase tracking-wider text-muted-foreground font-semibold mb-0.5 flex items-center gap-1.5">
                  <Crosshair className="h-3.5 w-3.5" /> Readiness
                </p>
                <p className={`text-lg font-bold ${band.color}`}>{band.label}</p>
                <p className="text-xs text-muted-foreground mt-1 max-w-[180px]">{band.tip}</p>
              </div>
            </div>

            {/* Factors */}
            <div className="flex-1 min-w-0">
              <div className="hidden sm:block mb-3">
                <p className="text-xs uppercase tracking-wider text-muted-foreground font-semibold mb-0.5 flex items-center gap-1.5">
                  <Crosshair className="h-3.5 w-3.5" /> Interview readiness
                </p>
                <p className={`text-lg font-bold ${band.color}`}>
                  {band.label}
                  <span className="text-sm font-normal text-muted-foreground ml-2.5">{band.tip}</span>
                </p>
              </div>

              <div className="grid sm:grid-cols-2 gap-x-6 gap-y-2.5">
                {factors.map((f) => (
                  <div key={f.label}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="text-muted-foreground flex items-center gap-1.5 min-w-0 truncate">
                        <f.icon className="h-3 w-3 shrink-0" />
                        {f.label}
                      </span>
                      <span className="font-semibold tabular-nums shrink-0 ml-2">{f.pct}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${f.pct}%` }}
                        transition={{ duration: 0.8, ease: 'easeOut' }}
                        className={`h-full rounded-full ${f.bar}`}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {action && (
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-dashed border-border px-3.5 py-2.5">
                  <p className="text-xs text-muted-foreground">
                    Next best step: <span className="font-semibold text-foreground">{action.text}</span>
                  </p>
                  <Button size="sm" variant="outline" className="h-7 text-xs" onClick={action.onClick}>
                    {action.label}
                  </Button>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}
