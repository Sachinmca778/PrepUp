'use client'

import { useCallback, useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  CalendarCheck,
  Loader2,
  Trophy,
  Check,
  X,
  Hand,
  RotateCcw,
  ChevronRight,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { difficultyStyle } from './helpers'
import type { ChallengeInfo } from './types'

type Phase = 'idle' | 'active' | 'submitting' | 'result'

export default function DailyChallenge({ onFinished }: { onFinished?: () => void }) {
  const [data, setData] = useState<ChallengeInfo | null>(null)
  const [phase, setPhase] = useState<Phase>('idle')
  const [idx, setIdx] = useState(0)
  const [answers, setAnswers] = useState<{ questionId: number; recalled: boolean }[]>([])
  const [hintOpen, setHintOpen] = useState(false)
  const [revealed, setRevealed] = useState(false)
  const [result, setResult] = useState<{ score: number; total: number; xpGained: number } | null>(null)
  const [justFinished, setJustFinished] = useState(false)

  const load = useCallback(async () => {
    try {
      const res = await fetch('/api/challenge')
      if (!res.ok) throw new Error()
      const d: ChallengeInfo = await res.json()
      setData(d)
      setPhase('idle')
      setIdx(0)
      setAnswers([])
      setHintOpen(false)
      setRevealed(false)
      setResult(null)
    } catch {
      /* silent */
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  if (!data) {
    return <div className="h-44 rounded-xl bg-muted animate-pulse" />
  }

  const start = () => {
    setPhase('active')
    setIdx(0)
    setAnswers([])
    setHintOpen(false)
    setRevealed(false)
  }

  const answer = async (recalled: boolean) => {
    const q = data.questions[idx]
    if (!q) return
    const next = [...answers, { questionId: q.id, recalled }]
    setAnswers(next)
    if (idx + 1 >= data.questions.length) {
      setPhase('submitting')
      try {
        const res = await fetch('/api/challenge', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ results: next }),
        })
        const json = await res.json()
        if (!res.ok) throw new Error(json?.error)
        setResult({ score: json.score, total: json.total, xpGained: json.xpGained })
        setJustFinished(true)
        onFinished?.()
        setTimeout(() => load(), 1800)
      } catch {
        setPhase('active')
      }
    } else {
      setIdx((i) => i + 1)
      setHintOpen(false)
      setRevealed(false)
    }
  }

  const q = data.questions[idx]
  const pctScore = result && result.total > 0 ? Math.round((result.score / result.total) * 100) : 0

  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <CalendarCheck className="h-4 w-4 text-violet-600" />
          Daily Challenge
          <span className="ml-auto text-xs font-normal text-muted-foreground">
            {data.questions.length || data.total} mixed questions · one shot a day
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* 14-day streak dots */}
        <div className="flex flex-wrap gap-1.5">
          {[...data.history].reverse().map((h) => (
            <div
              key={h.date}
              title={
                h.score != null
                  ? `${h.label}: ${h.score}/${h.total}`
                  : `${h.label}: not attempted`
              }
              className={`flex h-7 w-9 items-center justify-center rounded-md text-[10px] font-semibold ${
                h.score == null
                  ? 'bg-muted text-muted-foreground/60'
                  : h.score === h.total
                    ? 'bg-emerald-600 text-white'
                    : h.score / Math.max(h.total, 1) >= 0.6
                      ? 'bg-amber-500 text-white'
                      : 'bg-rose-500 text-white'
              }`}
            >
              {h.score != null ? `${h.score}` : h.label}
            </div>
          ))}
        </div>

        {phase === 'idle' && (
          <>
            {data.done ? (
              <div className="flex items-center gap-3 rounded-xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50/60 dark:bg-emerald-950/20 p-3">
                <Trophy className="h-6 w-6 text-emerald-600 shrink-0" />
                <div>
                  <p className="text-sm font-bold">
                    Today&apos;s challenge done — {data.score}/{data.total}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Come back tomorrow for a fresh set of {data.questions.length || 5}.
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm text-muted-foreground">
                  A quick mixed quiz from your own bank — answers hidden, hints allowed. Perfect
                  score earns bonus XP.
                </p>
                <Button onClick={start} className="shrink-0 bg-violet-600 hover:bg-violet-700 text-white">
                  Start <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
            )}
          </>
        )}

        <AnimatePresence mode="wait">
          {(phase === 'active' || phase === 'submitting') && q && (
            <motion.div
              key={q.id}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              className="rounded-xl border p-4 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-muted-foreground">
                  Q{idx + 1} / {data.questions.length}
                </span>
                <div className="flex gap-1.5">
                  <Badge variant="outline" className={`text-xs border-0 ${difficultyStyle[q.difficulty]}`}>
                    {q.difficulty}
                  </Badge>
                  <Badge variant="outline" className="text-xs text-muted-foreground">
                    {q.topic.name}
                  </Badge>
                </div>
              </div>
              <p className="font-semibold text-sm sm:text-base leading-relaxed">{q.question}</p>

              {q.hint && !revealed && (
                <div>
                  {!hintOpen ? (
                    <button
                      onClick={() => setHintOpen(true)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-violet-400 px-3 py-1 text-[11px] text-violet-700 dark:text-violet-400 hover:bg-violet-50 dark:hover:bg-violet-950/40"
                    >
                      <Hand className="h-3 w-3" /> Nudge
                    </button>
                  ) : (
                    <p className="rounded-lg bg-violet-50 dark:bg-violet-950/30 border border-violet-200 dark:border-violet-900 p-2.5 text-xs text-violet-900 dark:text-violet-100">
                      👉 {q.hint}
                    </p>
                  )}
                </div>
              )}

              {revealed ? (
                <div className="rounded-lg bg-muted/60 p-3 text-sm leading-relaxed whitespace-pre-wrap">
                  {q.answer}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">
                  Recall it in your head first — honesty is the real score.
                </p>
              )}

              <div className="flex flex-wrap gap-2 pt-1">
                {!revealed && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 text-xs"
                    onClick={() => setRevealed(true)}
                  >
                    Check answer
                  </Button>
                )}
                <Button
                  size="sm"
                  className="h-8 text-xs bg-emerald-600 hover:bg-emerald-700 text-white"
                  disabled={phase === 'submitting'}
                  onClick={() => answer(true)}
                >
                  <Check className="h-3.5 w-3.5 mr-1" /> I got it
                </Button>
                <Button
                  size="sm"
                  className="h-8 text-xs bg-rose-600 hover:bg-rose-700 text-white"
                  disabled={phase === 'submitting'}
                  onClick={() => answer(false)}
                >
                  <X className="h-3.5 w-3.5 mr-1" /> Missed it
                </Button>
                {phase === 'submitting' && (
                  <Loader2 className="h-4 w-4 animate-spin text-violet-500 self-center" />
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {justFinished && result && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="rounded-xl border-2 border-violet-300 dark:border-violet-800 bg-violet-50/60 dark:bg-violet-950/30 p-4 text-center"
          >
            <p className="text-3xl mb-1">{pctScore >= 80 ? '🏆' : pctScore >= 50 ? '👏' : '💪'}</p>
            <p className="font-bold">
              {result.score} / {result.total} · +{result.xpGained} XP
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              {pctScore === 100
                ? 'Perfect! Bonus XP unlocked.'
                : pctScore >= 60
                  ? 'Solid — missing cards will come back in Smart Study.'
                  : 'Every miss is a card your SRS now knows to repeat.'}
            </p>
          </motion.div>
        )}

        {!data.done && phase === 'idle' && data.questions.length === 0 && (
          <p className="text-sm text-muted-foreground">
            Add some questions first — the challenge pulls from your own bank.
            <RotateCcw className="inline h-3 w-3 ml-1" />
          </p>
        )}
      </CardContent>
    </Card>
  )
}
