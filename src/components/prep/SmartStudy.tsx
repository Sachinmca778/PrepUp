'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Zap, Eye, Loader2, RotateCcw, Check, SkipForward, Keyboard } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import CodeBlock from './CodeBlock'
import { colorStyle, difficultyStyle } from './helpers'
import type { StudyCard } from './types'

type Phase = 'loading' | 'setup' | 'session' | 'done'

const RATINGS = [
  { key: 'AGAIN', label: 'Again', hint: '1', cls: 'bg-rose-600 hover:bg-rose-700 text-white', desc: 'Bhool gaya' },
  { key: 'HARD', label: 'Hard', hint: '2', cls: 'bg-amber-600 hover:bg-amber-700 text-white', desc: 'Mushkil laga' },
  { key: 'GOOD', label: 'Good', hint: '3', cls: 'bg-emerald-600 hover:bg-emerald-700 text-white', desc: 'Aata hai' },
  { key: 'EASY', label: 'Easy', hint: '4', cls: 'bg-teal-600 hover:bg-teal-700 text-white', desc: 'Full confidence' },
] as const

export default function SmartStudy({
  onSessionEnd,
  onGoToQuestions,
}: {
  onSessionEnd: () => void
  onGoToQuestions: () => void
}) {
  const [phase, setPhase] = useState<Phase>('loading')
  const [due, setDue] = useState<StudyCard[]>([])
  const [fresh, setFresh] = useState<StudyCard[]>([])
  const [upcoming, setUpcoming] = useState(0)
  const [session, setSession] = useState<StudyCard[]>([])
  const [idx, setIdx] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const [ratings, setRatings] = useState<Record<string, number>>({})
  const [saving, setSaving] = useState(false)
  const [cardError, setCardError] = useState(false)
  const sessionRef = useRef(false)

  const load = useCallback(async () => {
    setPhase('loading')
    try {
      const res = await fetch('/api/review')
      if (!res.ok) throw new Error()
      const data = await res.json()
      setDue(data.due ?? [])
      setFresh(data.fresh ?? [])
      setUpcoming(data.upcoming ?? 0)
      setPhase('setup')
    } catch {
      setPhase('setup')
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const start = () => {
    const s = [...due, ...fresh].slice(0, 20)
    setSession(s)
    setIdx(0)
    setRevealed(false)
    setRatings({})
    sessionRef.current = false
    setPhase('session')
  }

  const rate = useCallback(
    async (rating: string) => {
      if (saving || cardError) return
      const card = session[idx]
      if (!card) return
      setSaving(true)
      setCardError(false)
      try {
        const res = await fetch('/api/review', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ questionId: card.id, rating }),
        })
        if (!res.ok) throw new Error()
        setRatings((r) => ({ ...r, [rating]: (r[rating] ?? 0) + 1 }))
        advance()
      } catch {
        setCardError(true)
      } finally {
        setSaving(false)
      }
    },
    [session, idx, saving, cardError]
  )

  const advance = () => {
    setRevealed(false)
    if (idx + 1 >= session.length) {
      setPhase('done')
      onSessionEnd()
    } else {
      setIdx((i) => i + 1)
    }
  }

  const skip = () => {
    setRatings((r) => ({ ...r, SKIP: (r.SKIP ?? 0) + 1 }))
    advance()
  }

  // Keyboard shortcuts
  useEffect(() => {
    if (phase !== 'session') return
    const handler = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      if (e.code === 'Space' || e.key === ' ') {
        e.preventDefault()
        setRevealed(true)
      } else if (revealed && ['1', '2', '3', '4'].includes(e.key)) {
        const map: Record<string, string> = { '1': 'AGAIN', '2': 'HARD', '3': 'GOOD', '4': 'EASY' }
        rate(map[e.key])
      } else if (e.key.toLowerCase() === 's') {
        skip()
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  })

  const card = session[idx]
  const total = session.length

  if (phase === 'loading') {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
      </div>
    )
  }

  // ---------- SETUP ----------
  if (phase === 'setup') {
    const hasCards = due.length + fresh.length > 0
    return (
      <div className="max-w-xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border bg-card p-6 sm:p-8"
        >
          <div className="text-center mb-6">
            <div className="inline-flex p-3 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 text-white mb-3">
              <Zap className="h-6 w-6" />
            </div>
            <h2 className="text-xl font-bold">Smart Study</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Spaced repetition — cards you forget come back sooner, mastered cards come back later.
            </p>
          </div>

          {hasCards ? (
            <>
              <div className="grid grid-cols-3 gap-3 mb-6">
                <div className="rounded-xl border p-3 text-center">
                  <p className="text-2xl font-bold text-amber-600">{due.length}</p>
                  <p className="text-xs text-muted-foreground">Due now</p>
                </div>
                <div className="rounded-xl border p-3 text-center">
                  <p className="text-2xl font-bold text-emerald-600">{fresh.length}</p>
                  <p className="text-xs text-muted-foreground">New</p>
                </div>
                <div className="rounded-xl border p-3 text-center">
                  <p className="text-2xl font-bold text-muted-foreground">{upcoming}</p>
                  <p className="text-xs text-muted-foreground">Upcoming</p>
                </div>
              </div>
              <Button onClick={start} className="w-full h-11 bg-gradient-to-r from-emerald-600 to-teal-600 hover:opacity-90">
                <Zap className="h-4 w-4 mr-2" /> Start Session ({Math.min(due.length + fresh.length, 20)} cards)
              </Button>
              <p className="text-xs text-center text-muted-foreground mt-3">
                Shortcuts: <Badge variant="secondary">Space</Badge> reveal ·{' '}
                <Badge variant="secondary">1-4</Badge> rate · <Badge variant="secondary">S</Badge> skip
              </p>
            </>
          ) : (
            <div className="text-center py-6">
              <p className="text-4xl mb-3">🎯</p>
              <p className="font-medium mb-1">Nothing to study right now</p>
              <p className="text-sm text-muted-foreground mb-4">
                Add questions, or come back when cards are due.
              </p>
              <Button variant="outline" onClick={onGoToQuestions} className="text-emerald-600 border-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950">
                Go to Questions
              </Button>
            </div>
          )}
        </motion.div>
      </div>
    )
  }

  // ---------- DONE ----------
  if (phase === 'done') {
    const r = ratings
    const totalRated = (r.AGAIN ?? 0) + (r.HARD ?? 0) + (r.GOOD ?? 0) + (r.EASY ?? 0)
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-xl mx-auto rounded-2xl border bg-card p-6 sm:p-8 text-center"
      >
        <div className="inline-flex p-3 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 text-white mb-4">
          <Check className="h-7 w-7" />
        </div>
        <h2 className="text-xl font-bold mb-1">Session Complete!</h2>
        <p className="text-sm text-muted-foreground mb-6">{totalRated} cards rated</p>

        <div className="grid grid-cols-4 gap-2 mb-6">
          {RATINGS.map((rt) => (
            <div key={rt.key} className="rounded-xl border p-3">
              <p className="text-xl font-bold">{r[rt.key] ?? 0}</p>
              <p className="text-xs text-muted-foreground">{rt.label}</p>
            </div>
          ))}
        </div>

        <div className="flex justify-center gap-3">
          <Button variant="outline" onClick={load}>
            <RotateCcw className="h-4 w-4 mr-1.5" /> New Session
          </Button>
          <Button variant="ghost" onClick={onSessionEnd}>
            Done
          </Button>
        </div>
      </motion.div>
    )
  }

  // ---------- SESSION ----------
  const cs = card ? colorStyle(card.topic.color) : null
  return (
    <div className="max-w-2xl mx-auto space-y-4">
      {/* progress */}
      <div className="flex items-center gap-3">
        <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
          <motion.div
            animate={{ width: `${((idx + 1) / total) * 100}%` }}
            className="h-full bg-gradient-to-r from-emerald-500 to-teal-600"
          />
        </div>
        <span className="text-xs font-mono text-muted-foreground shrink-0">
          {idx + 1}/{total}
        </span>
      </div>

      {cardError && (
        <p className="text-sm text-rose-600 text-center">Rating failed — try again</p>
      )}

      <AnimatePresence mode="wait">
        <motion.div
          key={card?.id ?? idx}
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -40 }}
          transition={{ duration: 0.18 }}
          className="rounded-2xl border-2 border-emerald-500/30 bg-card p-5 sm:p-7"
        >
          <div className="flex flex-wrap items-center gap-2 mb-4">
            {cs && <Badge variant="outline" className={`text-xs border-0 ${cs.chip}`}>{card.topic.name}</Badge>}
            <Badge className={`text-xs ${difficultyStyle[card.difficulty] ?? ''}`}>{card.difficulty}</Badge>
            {card.progress && card.progress.box > 0 && (
              <span className="flex items-center gap-1" title={`Box ${card.progress.box} of 5`}>
                {[1, 2, 3, 4, 5].map((b) => (
                  <span
                    key={b}
                    className={`h-1.5 w-1.5 rounded-full ${b <= card.progress!.box ? 'bg-emerald-500' : 'bg-muted-foreground/25'}`}
                  />
                ))}
              </span>
            )}
            {!card.progress && <Badge variant="secondary" className="text-xs">New</Badge>}
          </div>

          <h3 className="text-base sm:text-lg font-bold leading-relaxed mb-4">{card?.question}</h3>

          {!revealed ? (
            <div className="text-center py-8">
              <p className="text-sm text-muted-foreground mb-4">
                Think of the answer, then reveal
              </p>
              <Button onClick={() => setRevealed(true)} size="lg" variant="outline">
                <Eye className="h-4 w-4 mr-2" /> Reveal <span className="text-xs text-muted-foreground ml-2">(Space)</span>
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-sm leading-relaxed rounded-lg bg-muted/60 p-4 whitespace-pre-wrap">
                {card?.answer}
              </p>
              {card?.explanation && (
                <p className="text-sm leading-relaxed rounded-lg bg-amber-50 dark:bg-amber-950/30 p-4 whitespace-pre-wrap">
                  💡 {card.explanation}
                </p>
              )}
              {card?.codeExample && <CodeBlock code={card.codeExample} />}

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2">
                {RATINGS.map((rt) => (
                  <Button
                    key={rt.key}
                    onClick={() => rate(rt.key)}
                    disabled={saving}
                    className={`h-11 flex-col gap-0 ${rt.cls}`}
                  >
                    <span className="text-sm font-medium flex items-center gap-1">
                      {rt.label}
                      <kbd className="text-[10px] opacity-70">{rt.hint}</kbd>
                    </span>
                    <span className="text-[10px] opacity-80 font-normal">{rt.desc}</span>
                  </Button>
                ))}
              </div>
              {saving && (
                <p className="text-xs text-muted-foreground text-center flex items-center justify-center gap-1.5">
                  <Loader2 className="h-3 w-3 animate-spin" /> Saving...
                </p>
              )}
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      <div className="flex items-center justify-between">
        <p className="text-xs text-muted-foreground flex items-center gap-1.5">
          <Keyboard className="h-3.5 w-3.5" /> Space = reveal · 1-4 = rate
        </p>
        <Button variant="ghost" size="sm" onClick={skip}>
          <SkipForward className="h-4 w-4 mr-1.5" /> Skip (S)
        </Button>
      </div>
    </div>
  )
}
