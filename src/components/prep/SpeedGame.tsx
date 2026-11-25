'use client'

import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Zap, Loader2, Check, X, RotateCcw, ArrowLeft, Sparkles, Eye } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { GameQuestion, Topic } from './types'

type Phase = 'setup' | 'loading' | 'play' | 'done'

const DURATIONS = [60, 90, 120]

export default function SpeedGame({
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
  const [duration, setDuration] = useState(60)
  const [deck, setDeck] = useState<GameQuestion[]>([])
  const [idx, setIdx] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const [remaining, setRemaining] = useState(60)
  const [got, setGot] = useState(0)
  const [missed, setMissed] = useState(0)
  const [results, setResults] = useState<{ questionId: number; correct: boolean }[]>([])
  const [xpEarned, setXpEarned] = useState(0)
  const savedRef = useRef(false)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const resultsRef = useRef<{ questionId: number; correct: boolean }[]>([])
  const gotRef = useRef(0)

  const endGame = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
    setPhase('done')
  }

  const start = async () => {
    setPhase('loading')
    try {
      const res = await fetch('/api/quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topicId, count: 20 }),
      })
      if (!res.ok) throw new Error()
      const qs: GameQuestion[] = await res.json()
      if (qs.length === 0) throw new Error('empty')
      setDeck(qs)
      setIdx(0)
      setRevealed(false)
      setRemaining(duration)
      setGot(0)
      setMissed(0)
      setResults([])
      resultsRef.current = []
      gotRef.current = 0
      setXpEarned(0)
      savedRef.current = false
      setPhase('play')
    } catch {
      setPhase('setup')
    }
  }

  // countdown
  useEffect(() => {
    if (phase === 'play' && timerRef.current === null) {
      timerRef.current = setInterval(() => {
        setRemaining((r) => {
          if (r <= 1) {
            endGame()
            return 0
          }
          return r - 1
        })
      }, 1000)
    }
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current)
        timerRef.current = null
      }
    }
  }, [phase])

  const mark = (correct: boolean) => {
    const card = deck[idx]
    if (!card) return
    const entry = { questionId: card.id, correct }
    resultsRef.current = [...resultsRef.current, entry]
    setResults(resultsRef.current)
    if (correct) {
      gotRef.current += 1
      setGot(gotRef.current)
    } else {
      setMissed((m) => m + 1)
    }
    if (idx + 1 >= deck.length) {
      endGame()
    } else {
      setIdx((i) => i + 1)
      setRevealed(false)
    }
  }

  // keyboard: space reveal, 1 got, 2 missed
  useEffect(() => {
    if (phase !== 'play') return
    const handler = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      if (e.code === 'Space' || e.key === ' ') {
        e.preventDefault()
        setRevealed(true)
      } else if (revealed && e.key === '1') {
        mark(true)
      } else if (revealed && e.key === '2') {
        mark(false)
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  })

  // save once when done
  useEffect(() => {
    if (phase !== 'done' || savedRef.current || resultsRef.current.length === 0) return
    savedRef.current = true
    ;(async () => {
      try {
        const res = await fetch('/api/games', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            game: 'SPEED',
            results: resultsRef.current,
            timeTakenSec: duration - remaining,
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
  }, [phase, duration, remaining, onGameSaved])

  // ---------- SETUP ----------
  if (phase === 'setup' || phase === 'loading') {
    return (
      <div className="max-w-xl mx-auto rounded-2xl border bg-card p-6 sm:p-8">
        <div className="text-center mb-6">
          <div className="inline-flex p-3 rounded-full bg-gradient-to-br from-amber-500 to-rose-600 text-white mb-3">
            <Zap className="h-6 w-6" />
          </div>
          <h2 className="text-xl font-bold">Speed Round</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Rapid fire — reveal, self-mark, next. How many can you recall before the clock runs out?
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
          <div>
            <p className="text-sm font-medium mb-1.5">Duration</p>
            <div className="grid grid-cols-3 gap-2">
              {DURATIONS.map((d) => (
                <button
                  key={d}
                  onClick={() => setDuration(d)}
                  className={`rounded-lg border py-2.5 text-sm font-semibold transition-colors ${
                    duration === d
                      ? 'border-amber-500 bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300'
                      : 'border-border hover:bg-muted'
                  }`}
                >
                  {d}s
                </button>
              ))}
            </div>
          </div>
          <Button
            onClick={start}
            disabled={phase === 'loading'}
            className="w-full h-11 bg-gradient-to-r from-amber-600 to-rose-600 hover:opacity-90"
          >
            {phase === 'loading' ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Loading deck...
              </>
            ) : (
              'Start Round'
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
    const total = got + missed
    const pct = total > 0 ? Math.round((got / total) * 100) : 0
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-xl mx-auto rounded-2xl border bg-card p-6 sm:p-8 text-center"
      >
        <div className="inline-flex p-3 rounded-full bg-gradient-to-br from-amber-500 to-rose-600 text-white mb-4">
          <Zap className="h-7 w-7" />
        </div>
        <h2 className="text-xl font-bold mb-1">Time&apos;s Up!</h2>
        <p className="text-sm text-muted-foreground mb-4">{total} cards attempted</p>
        <div className="grid grid-cols-3 gap-3 mb-5">
          <div className="rounded-xl border p-3">
            <p className="text-xl font-bold text-emerald-600">{got}</p>
            <p className="text-xs text-muted-foreground">Got it</p>
          </div>
          <div className="rounded-xl border p-3">
            <p className="text-xl font-bold text-rose-600">{missed}</p>
            <p className="text-xs text-muted-foreground">Missed</p>
          </div>
          <div className="rounded-xl border p-3">
            <p
              className={`text-xl font-bold ${
                pct >= 70 ? 'text-emerald-600' : pct >= 40 ? 'text-amber-600' : 'text-rose-600'
              }`}
            >
              {pct}%
            </p>
            <p className="text-xs text-muted-foreground">Accuracy</p>
          </div>
        </div>
        {xpEarned > 0 && (
          <div className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 text-white px-4 py-1.5 mb-6">
            <Sparkles className="h-4 w-4" />
            <span className="font-bold">+{xpEarned} XP</span>
          </div>
        )}
        <p className="text-xs text-muted-foreground mb-6">
          Missed cards were logged — Smart Study will bring them back.
        </p>
        <div className="flex justify-center gap-3">
          <Button variant="outline" onClick={start}>
            <RotateCcw className="h-4 w-4 mr-1.5" /> Again
          </Button>
          <Button variant="ghost" onClick={onExit}>
            Back to Games
          </Button>
        </div>
      </motion.div>
    )
  }

  // ---------- PLAY ----------
  const card = deck[idx]
  const urgent = remaining <= 10
  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <div className="flex items-center justify-between gap-3">
        <Badge
          variant="secondary"
          className={`text-sm font-mono font-bold ${
            urgent ? 'text-rose-600 dark:text-rose-400 animate-pulse' : 'text-amber-600 dark:text-amber-400'
          }`}
        >
          ⏱ {remaining}s
        </Badge>
        <div className="flex items-center gap-2 text-xs">
          <Badge className="bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300">
            ✓ {got}
          </Badge>
          <Badge className="bg-rose-100 text-rose-800 dark:bg-rose-900/60 dark:text-rose-300">
            ✗ {missed}
          </Badge>
          <span className="text-muted-foreground">
            {idx + 1}/{deck.length}
          </span>
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={card?.id ?? idx}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -24 }}
          transition={{ duration: 0.12 }}
          className="rounded-2xl border-2 border-amber-500/40 bg-card p-5 sm:p-7"
        >
          <Badge variant="outline" className="text-xs mb-3">
            {card?.topic.name}
          </Badge>
          <h3 className="text-base sm:text-lg font-bold leading-relaxed mb-4">{card?.question}</h3>

          {!revealed ? (
            <div className="text-center py-6">
              <Button onClick={() => setRevealed(true)} size="lg" variant="outline">
                <Eye className="h-4 w-4 mr-2" /> Reveal <span className="text-xs text-muted-foreground ml-2">(Space)</span>
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-sm leading-relaxed rounded-lg bg-muted/60 p-4 whitespace-pre-wrap">
                {card?.answer}
              </p>
              <div className="grid grid-cols-2 gap-3">
                <Button
                  onClick={() => mark(true)}
                  className="h-12 bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  <Check className="h-4 w-4 mr-2" /> Got it <kbd className="text-[10px] opacity-70 ml-1">1</kbd>
                </Button>
                <Button
                  onClick={() => mark(false)}
                  className="h-12 bg-rose-600 hover:bg-rose-700 text-white"
                >
                  <X className="h-4 w-4 mr-2" /> Missed <kbd className="text-[10px] opacity-70 ml-1">2</kbd>
                </Button>
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      <button
        onClick={endGame}
        className="block mx-auto text-xs text-muted-foreground hover:text-foreground"
      >
        End round early
      </button>
    </div>
  )
}
