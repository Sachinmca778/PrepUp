'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Link2, Loader2, Check, RotateCcw, ArrowLeft, Sparkles, Timer } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { shuffleArray } from '@/lib/gamification'
import type { GameQuestion, Topic } from './types'

type Phase = 'setup' | 'loading' | 'play' | 'done'

type Side = 'q' | 'a'

function truncate(s: string, n: number) {
  return s.length > n ? s.slice(0, n).trimEnd() + '…' : s
}

export default function MatchGame({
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
  const [questions, setQuestions] = useState<GameQuestion[]>([])
  const [answers, setAnswers] = useState<GameQuestion[]>([])
  const [selected, setSelected] = useState<{ side: Side; id: number } | null>(null)
  const [matched, setMatched] = useState<Set<number>>(new Set())
  const [wrongPair, setWrongPair] = useState<{ q: number; a: number } | null>(null)
  const [mistakes, setMistakes] = useState(0)
  const [firstTry, setFirstTry] = useState<Set<number>>(new Set())
  const [attempted, setAttempted] = useState<Set<number>>(new Set())
  const [elapsed, setElapsed] = useState(0)
  const [xpEarned, setXpEarned] = useState(0)
  const savedRef = useRef(false)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    if (phase === 'play' && timerRef.current === null) {
      timerRef.current = setInterval(() => setElapsed((e) => e + 1), 1000)
    }
    if (phase !== 'play' && timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current)
        timerRef.current = null
      }
    }
  }, [phase])

  const start = async () => {
    setPhase('loading')
    try {
      const res = await fetch('/api/quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topicId, count: 6 }),
      })
      if (!res.ok) throw new Error()
      const qs: GameQuestion[] = await res.json()
      if (qs.length < 2) throw new Error('not enough')
      setQuestions(qs)
      setAnswers(shuffleArray(qs))
      setSelected(null)
      setMatched(new Set())
      setWrongPair(null)
      setMistakes(0)
      setFirstTry(new Set())
      setAttempted(new Set())
      setElapsed(0)
      setXpEarned(0)
      savedRef.current = false
      setPhase('play')
    } catch {
      setPhase('setup')
    }
  }

  const pick = (side: Side, id: number) => {
    if (matched.has(id)) return
    if (!selected) {
      setSelected({ side, id })
      return
    }
    if (selected.side === side) {
      setSelected({ side, id })
      return
    }
    // a pair attempt: question id must equal answer id
    const qId = selected.side === 'q' ? selected.id : id
    const aId = selected.side === 'a' ? selected.id : id
    if (qId === aId) {
      const newMatched = new Set(matched).add(qId)
      setMatched(newMatched)
      if (!attempted.has(qId)) setFirstTry(new Set(firstTry).add(qId))
      setSelected(null)
      if (newMatched.size === questions.length) setPhase('done')
    } else {
      setMistakes((m) => m + 1)
      setAttempted(new Set(attempted).add(qId))
      setWrongPair({ q: qId, a: aId })
      setTimeout(() => setWrongPair(null), 500)
      setSelected(null)
    }
  }

  // save once when done
  useEffect(() => {
    if (phase !== 'done' || savedRef.current || questions.length === 0) return
    savedRef.current = true
    ;(async () => {
      try {
        const res = await fetch('/api/games', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            game: 'MATCH',
            results: questions.map((q) => ({ questionId: q.id, correct: firstTry.has(q.id) })),
            timeTakenSec: elapsed,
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
  }, [phase, questions, firstTry, elapsed, onGameSaved])

  const perfectFirstTry = useMemo(() => firstTry.size, [firstTry])

  // ---------- SETUP ----------
  if (phase === 'setup' || phase === 'loading') {
    return (
      <div className="max-w-xl mx-auto rounded-2xl border bg-card p-6 sm:p-8">
        <div className="text-center mb-6">
          <div className="inline-flex p-3 rounded-full bg-gradient-to-br from-cyan-500 to-teal-600 text-white mb-3">
            <Link2 className="h-6 w-6" />
          </div>
          <h2 className="text-xl font-bold">Match Pairs</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Connect each question to its answer. First-try matches earn full XP — speed and memory
            both count.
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
            className="w-full h-11 bg-gradient-to-r from-cyan-600 to-teal-600 hover:opacity-90"
          >
            {phase === 'loading' ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Shuffling cards...
              </>
            ) : (
              'Start Matching'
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
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-xl mx-auto rounded-2xl border bg-card p-6 sm:p-8 text-center"
      >
        <div className="inline-flex p-3 rounded-full bg-gradient-to-br from-cyan-500 to-teal-600 text-white mb-4">
          <Check className="h-7 w-7" />
        </div>
        <h2 className="text-xl font-bold mb-1">All Matched!</h2>
        <p className="text-sm text-muted-foreground mb-4">
          {questions.length} pairs in {elapsed}s with {mistakes} mistake{mistakes === 1 ? '' : 's'}
        </p>
        <div className="grid grid-cols-3 gap-3 mb-5">
          <div className="rounded-xl border p-3">
            <p className="text-xl font-bold text-cyan-600">{perfectFirstTry}</p>
            <p className="text-xs text-muted-foreground">First-try</p>
          </div>
          <div className="rounded-xl border p-3">
            <p className="text-xl font-bold text-amber-600">{mistakes}</p>
            <p className="text-xs text-muted-foreground">Mistakes</p>
          </div>
          <div className="rounded-xl border p-3">
            <p className="text-xl font-bold">{elapsed}s</p>
            <p className="text-xs text-muted-foreground">Time</p>
          </div>
        </div>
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
  const tileCls = (side: Side, id: number) => {
    const base =
      'rounded-xl border-2 p-3 text-left text-xs sm:text-sm leading-snug transition-all min-h-[64px] break-words'
    if (matched.has(id)) {
      return `${base} border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 opacity-60`
    }
    if (wrongPair && ((side === 'q' && wrongPair.q === id) || (side === 'a' && wrongPair.a === id))) {
      return `${base} border-rose-500 bg-rose-50 dark:bg-rose-950/40 animate-pulse`
    }
    if (selected && selected.side === side && selected.id === id) {
      return `${base} border-cyan-500 bg-cyan-50 dark:bg-cyan-950/40 ring-2 ring-cyan-400/40`
    }
    return `${base} border-border hover:border-cyan-400 hover:bg-muted/50`
  }

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <div className="flex items-center justify-between gap-3">
        <Badge variant="secondary" className="text-xs text-cyan-600 dark:text-cyan-400">
          {matched.size}/{questions.length} matched
        </Badge>
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Timer className="h-3.5 w-3.5" /> {elapsed}s
          </span>
          <span className="text-rose-500">{mistakes} wrong</span>
        </div>
      </div>

      <p className="text-xs text-center text-muted-foreground">
        Tap a question, then its matching answer
      </p>

      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        <div className="space-y-3">
          <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground text-center">
            Questions
          </p>
          {questions.map((q) => (
            <motion.button
              key={q.id}
              whileTap={{ scale: 0.97 }}
              onClick={() => pick('q', q.id)}
              disabled={matched.has(q.id)}
              className={tileCls('q', q.id)}
            >
              {truncate(q.question, 90)}
            </motion.button>
          ))}
        </div>
        <div className="space-y-3">
          <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground text-center">
            Answers
          </p>
          {answers.map((a) => (
            <motion.button
              key={`a-${a.id}`}
              whileTap={{ scale: 0.97 }}
              onClick={() => pick('a', a.id)}
              disabled={matched.has(a.id)}
              className={tileCls('a', a.id)}
            >
              {truncate(a.answer, 90)}
            </motion.button>
          ))}
        </div>
      </div>
    </div>
  )
}
