'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Zap,
  Eye,
  Loader2,
  RotateCcw,
  Check,
  SkipForward,
  Keyboard,
  Volume2,
  PenLine,
  Sparkles,
  Hand,
  Crosshair,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import CodeBlock from './CodeBlock'
import DiagramBlock from './DiagramBlock'
import RichContent from './RichContent'
import Highlightable from './highlights'
import { useLang } from './lang'
import FocusTimer from './FocusTimer'
import { colorStyle, difficultyStyle, speakText, stopSpeaking } from './helpers'
import { extractKeywords, keywordCoverage, XP_REVIEW, XP_EXPLAIN_BONUS } from '@/lib/gamification'
import { readSessionCache, writeSessionCache } from '@/lib/client-cache'
import type { StudyCard } from './types'

type Phase = 'loading' | 'setup' | 'session' | 'done'

const RATINGS = [
  { key: 'AGAIN', label: 'Again', hint: '1', cls: 'bg-rose-600 hover:bg-rose-700 text-white', desc: 'Forgot' },
  { key: 'HARD', label: 'Hard', hint: '2', cls: 'bg-amber-600 hover:bg-amber-700 text-white', desc: 'Struggled' },
  { key: 'GOOD', label: 'Good', hint: '3', cls: 'bg-emerald-600 hover:bg-emerald-700 text-white', desc: 'Recalled' },
  { key: 'EASY', label: 'Easy', hint: '4', cls: 'bg-teal-600 hover:bg-teal-700 text-white', desc: 'Instant' },
] as const

const CONFIDENCE_FACES = ['🤔', '😐', '🙂', '😌', '😎']
const CONFIDENCE_LABELS = ['No idea', 'Unsure', 'Maybe', 'Pretty sure', 'Got this']

export default function SmartStudy({
  onSessionEnd,
  onGoToQuestions,
  drillWeak = false,
}: {
  onSessionEnd: () => void
  onGoToQuestions: () => void
  drillWeak?: boolean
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

  // --- new learning features ---
  const [confidence, setConfidence] = useState<number | null>(null)
  const [explainOpen, setExplainOpen] = useState(false)
  const [explainText, setExplainText] = useState('')
  const [sessionXp, setSessionXp] = useState(0)
  const [xpToast, setXpToast] = useState<number | null>(null)
  const [calibrationHits, setCalibrationHits] = useState(0)
  const [calibrationTotal, setCalibrationTotal] = useState(0)
  const [speaking, setSpeaking] = useState(false)
  const [hintShown, setHintShown] = useState(false)
  const { pick } = useLang()
  const [autoRead, setAutoRead] = useState(false)

  const sessionRef = useRef(false)
  const xpTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const load = useCallback(async () => {
    const cacheKey = `prepup_cache_smartstudy_${drillWeak ? 'weak' : 'normal'}`
    const cached = readSessionCache<{ due?: StudyCard[]; fresh?: StudyCard[]; upcoming?: number }>(cacheKey)
    if (cached) {
      setDue(cached.due ?? [])
      setFresh(cached.fresh ?? [])
      setUpcoming(cached.upcoming ?? 0)
      setPhase('setup')
    } else {
      setPhase('loading')
    }
    try {
      const res = await fetch(drillWeak ? '/api/review?mode=weak' : '/api/review')
      if (!res.ok) throw new Error()
      const data = await res.json()
      setDue(data.due ?? [])
      setFresh(data.fresh ?? [])
      setUpcoming(data.upcoming ?? 0)
      writeSessionCache(cacheKey, {
        due: data.due ?? [],
        fresh: data.fresh ?? [],
        upcoming: data.upcoming ?? 0,
      })
      setPhase('setup')
    } catch {
      setPhase('setup')
    }
  }, [drillWeak])

  useEffect(() => {
    load()
    try {
      setAutoRead(localStorage.getItem('preppup-auto-read') === 'on')
    } catch {
      /* no storage */
    }
    return () => {
      stopSpeaking()
      if (xpTimer.current) clearTimeout(xpTimer.current)
    }
  }, [load])

  const resetCardState = () => {
    setRevealed(false)
    setConfidence(null)
    setExplainOpen(false)
    setExplainText('')
    setHintShown(false)
    stopSpeaking()
    setSpeaking(false)
  }

  const start = () => {
    const s = [...due, ...fresh].slice(0, 20)
    setSession(s)
    setIdx(0)
    setRatings({})
    setSessionXp(0)
    setCalibrationHits(0)
    setCalibrationTotal(0)
    resetCardState()
    sessionRef.current = false
    setPhase('session')
  }

  const showXp = (amount: number) => {
    setXpToast(amount)
    if (xpTimer.current) clearTimeout(xpTimer.current)
    xpTimer.current = setTimeout(() => setXpToast(null), 1300)
  }

  const rate = useCallback(
    async (rating: string) => {
      if (saving || cardError) return
      const card = session[idx]
      if (!card) return
      setSaving(true)
      setCardError(false)
      const sentConfidence = confidence
      const sentExplanation = explainText.trim().length >= 20 ? explainText.trim() : null
      try {
        const res = await fetch('/api/review', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            questionId: card.id,
            rating,
            confidence: sentConfidence,
            explanation: sentExplanation,
          }),
        })
        if (!res.ok) throw new Error()
        const data = await res.json()
        setRatings((r) => ({ ...r, [rating]: (r[rating] ?? 0) + 1 }))
        if (typeof data.xpGained === 'number') {
          setSessionXp((x) => x + data.xpGained)
          showXp(data.xpGained)
        }
        // calibration tracking: predicted recall (4-5) vs actual (GOOD/EASY)
        if (sentConfidence != null) {
          const predicted = sentConfidence >= 4
          const actual = rating === 'GOOD' || rating === 'EASY'
          setCalibrationTotal((t) => t + 1)
          if (predicted === actual) setCalibrationHits((h) => h + 1)
        }
        advance()
      } catch {
        setCardError(true)
      } finally {
        setSaving(false)
      }
    },
    [session, idx, saving, cardError, confidence, explainText]
  )

  const advance = () => {
    resetCardState()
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

  const card = session[idx]
  const total = session.length

  // Auto-read on reveal (Settings toggle)
  useEffect(() => {
    if (!revealed || !card || !autoRead) return
    const ok = speakText(card.answer, () => setSpeaking(false))
    setSpeaking(ok)
  }, [revealed])

  const toggleSpeak = () => {
    if (speaking) {
      stopSpeaking()
      setSpeaking(false)
      return
    }
    if (!card) return
    const text = revealed ? `${card.question}. ${card.answer}` : card.question
    const ok = speakText(text, () => setSpeaking(false))
    setSpeaking(ok)
  }

  // Keyboard shortcuts
  useEffect(() => {
    if (phase !== 'session') return
    const handler = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      if (e.code === 'Space' || e.key === ' ') {
        e.preventDefault()
        if (!revealed) setRevealed(true)
      } else if (revealed && ['1', '2', '3', '4'].includes(e.key)) {
        const map: Record<string, string> = { '1': 'AGAIN', '2': 'HARD', '3': 'GOOD', '4': 'EASY' }
        rate(map[e.key])
      } else if (e.key.toLowerCase() === 's') {
        skip()
      } else if (e.key.toLowerCase() === 'l') {
        toggleSpeak()
      } else if (e.key.toLowerCase() === 'h') {
        setHintShown(true)
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  })

  const coverage =
    revealed && explainText.trim().length >= 20 && card
      ? keywordCoverage(explainText, extractKeywords(card.answer, 6))
      : null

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
            <div
              className={`inline-flex p-3 rounded-full text-white mb-3 ${
                drillWeak
                  ? 'bg-gradient-to-br from-rose-500 to-orange-600'
                  : 'bg-gradient-to-br from-emerald-500 to-teal-600'
              }`}
            >
              {drillWeak ? <Crosshair className="h-6 w-6" /> : <Zap className="h-6 w-6" />}
            </div>
            <h2 className="text-xl font-bold">
              {drillWeak ? 'Weak Spot Drill' : 'Smart Study'}
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              {drillWeak
                ? 'Only your problem cards — the ones you got wrong. Beat them until they stick.'
                : 'Spaced repetition — cards you forget come back sooner, mastered cards come back later.'}
            </p>
          </div>

          {hasCards ? (
            <>
              {drillWeak ? (
                <div className="rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50/60 dark:bg-rose-950/20 p-3 mb-5 text-center">
                  <p className="text-2xl font-bold text-rose-600">{due.length}</p>
                  <p className="text-xs text-muted-foreground">weak cards queued</p>
                </div>
              ) : (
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
              )}
              <Button
                onClick={start}
                className={`w-full h-11 hover:opacity-90 text-white ${
                  drillWeak
                    ? 'bg-gradient-to-r from-rose-500 to-orange-600'
                    : 'bg-gradient-to-r from-emerald-600 to-teal-600'
                }`}
              >
                {drillWeak ? (
                  <Crosshair className="h-4 w-4 mr-2" />
                ) : (
                  <Zap className="h-4 w-4 mr-2" />
                )}{' '}
                Start {drillWeak ? 'Drill' : 'Session'} ({Math.min(due.length + fresh.length, 20)} cards)
              </Button>
              {!drillWeak && (
                <div className="grid grid-cols-3 gap-2 mt-4 text-center">
                  <div className="rounded-lg bg-muted/50 p-2.5">
                    <p className="text-xs font-semibold">✍️ Explain mode</p>
                    <p className="text-[11px] text-muted-foreground">Prove you understand</p>
                  </div>
                  <div className="rounded-lg bg-muted/50 p-2.5">
                    <p className="text-xs font-semibold">💡 Hint first</p>
                    <p className="text-[11px] text-muted-foreground">Peek, then recall</p>
                  </div>
                  <div className="rounded-lg bg-muted/50 p-2.5">
                    <p className="text-xs font-semibold">🔊 Listen</p>
                    <p className="text-[11px] text-muted-foreground">Hands-free revision</p>
                  </div>
                </div>
              )}
              <div className="mt-4">
                <FocusTimer />
              </div>
              <p className="text-xs text-center text-muted-foreground mt-3">
                Shortcuts: <Badge variant="secondary">Space</Badge> reveal ·{' '}
                <Badge variant="secondary">H</Badge> hint · <Badge variant="secondary">1-4</Badge> rate ·{' '}
                <Badge variant="secondary">S</Badge> skip · <Badge variant="secondary">L</Badge> listen
              </p>
            </>
          ) : (
            <div className="text-center py-6">
              <p className="text-4xl mb-3">🎯</p>
              <p className="font-medium mb-1">
                {drillWeak ? 'No weak spots — flawless!' : 'Nothing to study right now'}
              </p>
              <p className="text-sm text-muted-foreground mb-4">
                {drillWeak
                  ? 'You have not marked any card as forgotten yet.'
                  : 'Add questions, or come back when cards are due.'}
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
        <p className="text-sm text-muted-foreground mb-4">{totalRated} cards rated</p>

        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.15 }}
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 text-white px-5 py-2 mb-6"
        >
          <Sparkles className="h-4 w-4" />
          <span className="font-bold text-lg">+{sessionXp} XP earned</span>
        </motion.div>

        <div className="grid grid-cols-4 gap-2 mb-4">
          {RATINGS.map((rt) => (
            <div key={rt.key} className="rounded-xl border p-3">
              <p className="text-xl font-bold">{r[rt.key] ?? 0}</p>
              <p className="text-xs text-muted-foreground">{rt.label}</p>
            </div>
          ))}
        </div>

        {calibrationTotal > 0 && (
          <div className="rounded-xl border border-violet-200 dark:border-violet-900 bg-violet-50 dark:bg-violet-950/30 p-3 mb-4">
            <p className="text-sm font-semibold text-violet-700 dark:text-violet-300">
              🎯 Memory prediction accuracy: {calibrationHits}/{calibrationTotal}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Knowing what you don&apos;t know is a superpower — keep predicting before you flip.
            </p>
          </div>
        )}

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
      {/* XP toast */}
      <AnimatePresence>
        {xpToast != null && (
          <motion.div
            initial={{ opacity: 0, y: -16, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10 }}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-50 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 text-white px-4 py-1.5 font-bold shadow-lg"
          >
            +{xpToast} XP
          </motion.div>
        )}
      </AnimatePresence>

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
        <Badge variant="secondary" className="text-xs shrink-0 text-amber-600 dark:text-amber-400">
          <Sparkles className="h-3 w-3 mr-1" /> {sessionXp} XP
        </Badge>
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
            <button
              onClick={toggleSpeak}
              className={`ml-auto inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs transition-colors ${
                speaking
                  ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                  : 'text-muted-foreground hover:bg-muted'
              }`}
              aria-label={speaking ? 'Stop reading' : 'Read aloud'}
            >
              <Volume2 className={`h-3.5 w-3.5 ${speaking ? 'animate-pulse' : ''}`} />
              {speaking ? 'Stop' : 'Listen (L)'}
            </button>
          </div>

          <h3 className="text-base sm:text-lg font-bold leading-relaxed mb-4">{card?.question}</h3>

          {!revealed ? (
            <div className="space-y-4">
              {/* Confidence prediction */}
              <div className="rounded-xl border border-violet-200 dark:border-violet-900 bg-violet-50/50 dark:bg-violet-950/20 p-3.5">
                <p className="text-xs font-semibold mb-2 text-violet-700 dark:text-violet-300">
                  🎯 How confident are you? (optional)
                </p>
                <div className="flex gap-2">
                  {CONFIDENCE_FACES.map((face, i) => (
                    <button
                      key={i}
                      onClick={() => setConfidence(confidence === i + 1 ? null : i + 1)}
                      title={CONFIDENCE_LABELS[i]}
                      className={`flex-1 rounded-lg border py-2 text-xl transition-all ${
                        confidence === i + 1
                          ? 'border-violet-500 bg-violet-100 dark:bg-violet-900 scale-110'
                          : 'border-border hover:bg-muted'
                      }`}
                      aria-label={`Confidence ${i + 1}: ${CONFIDENCE_LABELS[i]}`}
                    >
                      {face}
                    </button>
                  ))}
                </div>
                {confidence != null && (
                  <p className="text-[11px] text-muted-foreground mt-1.5 text-center">
                    Prediction: {CONFIDENCE_LABELS[confidence - 1]}
                  </p>
                )}
              </div>

              {/* Feynman explain-first */}
              {!explainOpen ? (
                <button
                  onClick={() => setExplainOpen(true)}
                  className="w-full flex items-center justify-center gap-2 rounded-xl border border-dashed border-amber-400 dark:border-amber-700 py-2.5 text-sm text-amber-700 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/40 transition-colors"
                >
                  <PenLine className="h-4 w-4" />
                  Explain it in your own words (+{XP_EXPLAIN_BONUS} XP)
                </button>
              ) : (
                <div className="rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50/50 dark:bg-amber-950/20 p-3">
                  <p className="text-xs font-semibold mb-2 text-amber-700 dark:text-amber-400">
                    ✍️ Your explanation (Feynman technique)
                  </p>
                  <Textarea
                    value={explainText}
                    onChange={(e) => setExplainText(e.target.value)}
                    placeholder="Pretend you're teaching a friend — write the answer in your own words..."
                    className="min-h-[90px] bg-white dark:bg-background text-sm"
                  />
                  <div className="flex justify-between items-center mt-1.5">
                    <span className="text-[11px] text-muted-foreground">
                      {explainText.trim().length < 20
                        ? `${explainText.trim().length}/20 chars for XP + keyword check`
                        : 'Ready — keyword check after reveal'}
                    </span>
                    <button
                      onClick={() => setExplainOpen(false)}
                      className="text-[11px] text-muted-foreground hover:text-foreground"
                    >
                      Hide
                    </button>
                  </div>
                </div>
              )}

              {/* Progressive hint before reveal: gentle nudge first, then memory hook */}
              {card && (card.hint || card.memoryHook || card.explanation) && (
                <div className="text-center">
                  {!hintShown ? (
                    <button
                      onClick={() => setHintShown(true)}
                      className="inline-flex items-center gap-2 rounded-full border border-dashed border-violet-400 dark:border-violet-700 px-4 py-1.5 text-xs text-violet-700 dark:text-violet-400 hover:bg-violet-50 dark:hover:bg-violet-950/40 transition-colors"
                    >
                      <Hand className="h-3.5 w-3.5" />
                      Need a nudge? (H) — hints, not the answer
                    </button>
                  ) : (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-2 text-left"
                    >
                      {card.hint && (
                        <div className="rounded-xl border border-violet-300 dark:border-violet-800 bg-violet-50/70 dark:bg-violet-950/30 p-3">
                          <p className="text-[11px] font-bold text-violet-700 dark:text-violet-300 mb-1">
                            👉 NUDGE — think about this
                          </p>
                          <p className="text-sm text-violet-900 dark:text-violet-100">{card.hint}</p>
                        </div>
                      )}
                      {(card.memoryHook || card.explanation) && (
                        <div className="rounded-xl border border-sky-300 dark:border-sky-800 bg-sky-50/70 dark:bg-sky-950/30 p-3">
                          <p className="text-[11px] font-bold text-sky-700 dark:text-sky-300 mb-1">
                            🧠 MEMORY HOOK — try recalling with this
                          </p>
                          <p className="text-sm text-sky-900 dark:text-sky-100">
                            {card.memoryHook ?? card.explanation}
                          </p>
                        </div>
                      )}
                    </motion.div>
                  )}
                </div>
              )}

              <div className="text-center">
                <Button onClick={() => setRevealed(true)} size="lg" variant="outline">
                  <Eye className="h-4 w-4 mr-2" /> Reveal <span className="text-xs text-muted-foreground ml-2">(Space)</span>
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {card?.memoryHook && (
                <p className="text-sm rounded-lg border border-sky-200 dark:border-sky-900 bg-sky-50/70 dark:bg-sky-950/30 p-3 whitespace-pre-wrap">
                  🧠 <span className="font-semibold">Memory hook:</span> {card.memoryHook}
                </p>
              )}
              <div className="rounded-lg bg-muted/60 p-4">
                <Highlightable
                  questionId={card?.id}
                  field="answer"
                >
                  <RichContent content={card ? pick(card.answer, card.answerHi) : null} />
                </Highlightable>
              </div>
              {pick(card?.explanation, card?.explanationHi) && (
                <div className="rounded-lg bg-amber-50 dark:bg-amber-950/30 p-4">
                  <Highlightable
                    questionId={card?.id}
                    field="explanation"
                  >
                    <RichContent
                      content={pick(card.explanation, card.explanationHi)}
                      className="text-amber-900 dark:text-amber-100/90"
                    />
                  </Highlightable>
                </div>
              )}
              {card?.diagram && <DiagramBlock diagram={card.diagram} />}
              {card?.codeExample && <CodeBlock code={card.codeExample} />}

              {/* Feynman keyword coverage */}
              {coverage && (
                <div className="rounded-xl border border-teal-300 dark:border-teal-800 bg-teal-50/60 dark:bg-teal-950/30 p-4">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-xs font-bold text-teal-700 dark:text-teal-300">
                      ✍️ Concept coverage of your explanation
                    </p>
                    <span
                      className={`text-sm font-bold ${
                        coverage.score >= 70
                          ? 'text-emerald-600'
                          : coverage.score >= 40
                            ? 'text-amber-600'
                            : 'text-rose-600'
                      }`}
                    >
                      {coverage.score}%
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-muted overflow-hidden mb-3">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${coverage.score}%` }}
                      className={`h-full rounded-full ${
                        coverage.score >= 70
                          ? 'bg-emerald-500'
                          : coverage.score >= 40
                            ? 'bg-amber-500'
                            : 'bg-rose-500'
                      }`}
                    />
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {coverage.matched.map((k) => (
                      <span
                        key={k}
                        className="rounded-full bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300 text-[11px] px-2 py-0.5"
                      >
                        ✓ {k}
                      </span>
                    ))}
                    {coverage.missed.map((k) => (
                      <span
                        key={k}
                        className="rounded-full bg-rose-100 dark:bg-rose-900/60 text-rose-800 dark:text-rose-300 text-[11px] px-2 py-0.5"
                      >
                        ✗ {k}
                      </span>
                    ))}
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-2">
                    Saved to Notes ✓ — missed chips are the ideas to revisit.
                  </p>
                </div>
              )}

              {/* calibration feedback */}
              {confidence != null && (
                <p className="text-xs text-center text-muted-foreground">
                  You predicted:{' '}
                  <span className="font-semibold">
                    {CONFIDENCE_FACES[confidence - 1]} {CONFIDENCE_LABELS[confidence - 1]}
                  </span>
                  {confidence >= 4 && ' — rate honestly below'}
                  {confidence <= 2 && ' — surprise yourself below if you got it!'}
                </p>
              )}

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
                    <span className="text-[10px] opacity-80 font-normal">
                      {rt.desc} · +{XP_REVIEW[rt.key]}
                    </span>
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
          <Keyboard className="h-3.5 w-3.5" /> Space = reveal · H = hint · 1-4 = rate · L = listen
        </p>
        <Button variant="ghost" size="sm" onClick={skip}>
          <SkipForward className="h-4 w-4 mr-1.5" /> Skip (S)
        </Button>
      </div>
    </div>
  )
}
