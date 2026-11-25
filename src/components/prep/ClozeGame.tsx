'use client'

import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Puzzle, Loader2, Check, X, RotateCcw, ArrowLeft, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { buildCloze } from '@/lib/gamification'
import type { GameQuestion, Topic } from './types'

type Phase = 'setup' | 'loading' | 'play' | 'done'

type Round = {
  q: GameQuestion
  tokens: ReturnType<typeof buildCloze>
  blanks: string[]
}

export default function ClozeGame({
  topics,
  onGameSaved,
  onExit,
}: {
  topics: Topic[]
  onGameSaved: () => void
  onExit: () => void
}) {
  const [phase, setPhase] = useState<Phase>('setup')
  const [topicId, setTopicId] = useState('all')
  const [rounds, setRounds] = useState<Round[]>([])
  const [idx, setIdx] = useState(0)
  const [inputs, setInputs] = useState<string[]>([])
  const [checked, setChecked] = useState<boolean[] | null>(null)
  const [results, setResults] = useState<{ questionId: number; correct: boolean }[]>([])
  const [score, setScore] = useState(0)
  const [xpEarned, setXpEarned] = useState(0)
  const startedAt = useRef<number>(0)
  const savedRef = useRef(false)

  const start = async () => {
    setPhase('loading')
    try {
      const res = await fetch('/api/quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topicId, count: 10 }),
      })
      if (!res.ok) throw new Error()
      const questions: GameQuestion[] = await res.json()
      const built = questions
        .map((q) => {
          const tokens = buildCloze(q.answer, 3)
          return { q, tokens, blanks: tokens.filter((t) => t.type === 'blank').map((t) => (t as { answer: string }).answer) }
        })
        .filter((r) => r.blanks.length >= 1)
      if (built.length === 0) throw new Error('no rounds')
      setRounds(built)
      setIdx(0)
      setInputs(new Array(built[0].blanks.length).fill(''))
      setChecked(null)
      setResults([])
      setScore(0)
      setXpEarned(0)
      savedRef.current = false
      startedAt.current = Date.now()
      setPhase('play')
    } catch {
      setPhase('setup')
    }
  }

  const round = rounds[idx]

  const check = () => {
    if (!round || checked) return
    const outcome = round.blanks.map(
      (b, i) => (inputs[i] ?? '').trim().toLowerCase() === b.toLowerCase()
    )
    setChecked(outcome)
    const allCorrect = outcome.every(Boolean)
    setScore((s) => s + (allCorrect ? 1 : 0))
    setResults((r) => [...r, { questionId: round.q.id, correct: allCorrect }])
  }

  const next = () => {
    if (idx + 1 >= rounds.length) {
      setPhase('done')
    } else {
      setIdx((i) => i + 1)
      setInputs(new Array(rounds[idx + 1].blanks.length).fill(''))
      setChecked(null)
    }
  }

  // save once when done
  useEffect(() => {
    if (phase !== 'done' || savedRef.current || results.length === 0) return
    savedRef.current = true
    ;(async () => {
      try {
        const res = await fetch('/api/games', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            game: 'CLOZE',
            results,
            timeTakenSec: Math.round((Date.now() - startedAt.current) / 1000),
          }),
        })
        if (res.ok) {
          const data = await res.json()
          setXpEarned(data.xpGained ?? 0)
          onGameSaved()
        }
      } catch {
        /* silent */
      }
    })()
  }, [phase, results, onGameSaved])

  // ---------- SETUP ----------
  if (phase === 'setup' || phase === 'loading') {
    return (
      <div className="max-w-xl mx-auto rounded-2xl border bg-card p-6 sm:p-8">
        <div className="text-center mb-6">
          <div className="inline-flex p-3 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-600 text-white mb-3">
            <Puzzle className="h-6 w-6" />
          </div>
          <h2 className="text-xl font-bold">Fill the Blanks</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Key terms are hidden from the answer — type the missing words. Active recall beats
            re-reading.
          </p>
        </div>
        <div className="space-y-4">
          <div>
            <p className="text-sm font-medium mb-1.5">Topic</p>
            <Select value={topicId} onValueChange={setTopicId}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Topics</SelectItem>
                {topics.map((t) => (
                  <SelectItem key={t.id} value={String(t.id)}>
                    {t.name} ({t.totalQuestions} Q)
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button
            onClick={start}
            disabled={phase === 'loading'}
            className="w-full h-11 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:opacity-90"
          >
            {phase === 'loading' ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Building puzzle...
              </>
            ) : (
              'Start Game'
            )}
          </Button>
          <Button variant="ghost" onClick={onExit} className="w-full text-muted-foreground">
            <ArrowLeft className="h-4 w-4 mr-1.5" /> Back to games
          </Button>
        </div>
      </div>
    )
  }

  // ---------- DONE ----------
  if (phase === 'done') {
    const pct = results.length > 0 ? Math.round((score / results.length) * 100) : 0
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-xl mx-auto rounded-2xl border bg-card p-6 sm:p-8 text-center"
      >
        <div className="inline-flex p-3 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-600 text-white mb-4">
          <Check className="h-7 w-7" />
        </div>
        <h2 className="text-xl font-bold mb-1">Puzzle Complete!</h2>
        <p className="text-sm text-muted-foreground mb-4">
          {score}/{results.length} puzzles solved perfectly
        </p>
        <p className={`text-4xl font-bold mb-4 ${pct >= 70 ? 'text-emerald-600' : pct >= 40 ? 'text-amber-600' : 'text-rose-600'}`}>
          {pct}%
        </p>
        {xpEarned > 0 && (
          <div className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 text-white px-4 py-1.5 mb-6">
            <Sparkles className="h-4 w-4" />
            <span className="font-bold">+{xpEarned} XP</span>
          </div>
        )}
        <div className="flex justify-center gap-3">
          <Button variant="outline" onClick={start}>
            <RotateCcw className="h-4 w-4 mr-1.5" /> Play Again
          </Button>
          <Button variant="ghost" onClick={onExit}>
            Back to Games
          </Button>
        </div>
      </motion.div>
    )
  }

  // ---------- PLAY ----------
  const allFilled = inputs.every((v) => v.trim().length > 0)
  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <div className="flex items-center gap-3">
        <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
          <motion.div
            animate={{ width: `${((idx + 1) / rounds.length) * 100}%` }}
            className="h-full bg-gradient-to-r from-violet-500 to-fuchsia-600"
          />
        </div>
        <span className="text-xs font-mono text-muted-foreground">
          {idx + 1}/{rounds.length}
        </span>
        <Badge variant="secondary" className="text-xs text-violet-600 dark:text-violet-400">
          {score} solved
        </Badge>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={round?.q.id ?? idx}
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -40 }}
          transition={{ duration: 0.18 }}
          className="rounded-2xl border-2 border-violet-500/30 bg-card p-5 sm:p-7"
        >
          <Badge variant="outline" className="text-xs mb-3">
            {round?.q.topic.name}
          </Badge>
          <h3 className="text-base sm:text-lg font-bold leading-relaxed mb-5">{round?.q.question}</h3>

          <p className="text-sm sm:text-base leading-loose">
            {round?.tokens.map((tok, ti) => {
              if (tok.type === 'text') return <span key={ti}>{tok.value}</span>
              const bi = round.blanks.indexOf(tok.answer)
              const state = checked ? (checked[bi] ? 'ok' : 'bad') : 'idle'
              return (
                <span key={ti} className="inline-flex items-baseline mx-0.5">
                  <input
                    value={inputs[bi] ?? ''}
                    disabled={!!checked}
                    onChange={(e) => {
                      const next = [...inputs]
                      next[bi] = e.target.value
                      setInputs(next)
                    }}
                    placeholder="______"
                    className={`inline-block w-28 sm:w-36 border-b-2 bg-transparent px-1 py-0.5 text-center font-semibold focus:outline-none transition-colors ${
                      state === 'ok'
                        ? 'border-emerald-500 text-emerald-600'
                        : state === 'bad'
                          ? 'border-rose-500 text-rose-600 line-through'
                          : 'border-violet-400 dark:border-violet-600 focus:border-violet-600'
                    }`}
                    aria-label={`Blank ${bi + 1}`}
                  />
                  {checked && !checked[bi] && (
                    <span className="ml-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                      ({tok.answer})
                    </span>
                  )}
                </span>
              )
            })}
          </p>

          <div className="flex justify-center gap-3 mt-6">
            {!checked ? (
              <Button onClick={check} disabled={!allFilled} className="bg-violet-600 hover:bg-violet-700">
                <Check className="h-4 w-4 mr-2" /> Check
              </Button>
            ) : (
              <Button onClick={next} className="bg-violet-600 hover:bg-violet-700">
                {idx + 1 >= rounds.length ? 'See Results' : 'Next Puzzle'} →
              </Button>
            )}
          </div>
          {checked && (
            <p className="text-xs text-center mt-3 text-muted-foreground flex items-center justify-center gap-1">
              {checked.every(Boolean) ? (
                <span className="text-emerald-600 font-medium flex items-center gap-1">
                  <Check className="h-3.5 w-3.5" /> Perfect — all blanks correct!
                </span>
              ) : (
                <span className="flex items-center gap-1">
                  <X className="h-3.5 w-3.5 text-rose-500" />
                  Correct words shown in green — they&apos;ll come back in Smart Study.
                </span>
              )}
            </p>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
