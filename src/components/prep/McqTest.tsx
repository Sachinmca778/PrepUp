'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ListChecks,
  Play,
  Timer,
  CheckCircle2,
  XCircle,
  ChevronLeft,
  ChevronRight,
  Trophy,
  RotateCcw,
  Loader2,
  Zap,
  Flame,
  Target,
  Send,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import CodeBlock from './CodeBlock'
import { setStudyContext } from './study-context'
import { useLang } from './lang'
import { difficultyStyle } from './helpers'
import type { Topic, McqQuestion, McqCheckResult, McqSubmitResult } from './types'

type Mode = 'practice' | 'exam'
type Phase = 'setup' | 'running' | 'result'

const LETTERS = ['A', 'B', 'C', 'D']

export default function McqTest({
  topics,
  onAttemptSaved,
  initialTopicId = 'all',
}: {
  topics: Topic[]
  onAttemptSaved: () => void
  initialTopicId?: string
}) {
  const { pick, lang } = useLang()
  const [phase, setPhase] = useState<Phase>('setup')
  const [mode, setMode] = useState<Mode>('practice')
  const [topicId, setTopicId] = useState(initialTopicId)
  const [difficulty, setDifficulty] = useState('all')
  const [count, setCount] = useState('10')
  const [questions, setQuestions] = useState<McqQuestion[]>([])
  const [current, setCurrent] = useState(0)
  const [loading, setLoading] = useState(false)

  // practice state
  const [checks, setChecks] = useState<Record<number, { choice: number; result: McqCheckResult }>>({})
  const [checking, setChecking] = useState(false)
  const [streak, setStreak] = useState(0)
  const [bestStreak, setBestStreak] = useState(0)

  // exam state
  const [choices, setChoices] = useState<Record<number, number>>({})

  // result
  const [result, setResult] = useState<McqSubmitResult | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const [elapsed, setElapsed] = useState(0)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const mcqTopics = useMemo(() => topics.filter((t) => t.mcqCount > 0), [topics])
  const totalMcqAvailable = useMemo(
    () => mcqTopics.reduce((n, t) => n + t.mcqCount, 0),
    [mcqTopics]
  )

  useEffect(() => setTopicId(initialTopicId), [initialTopicId])

  // attribute study time to the selected MCQ topic
  useEffect(() => {
    setStudyContext({ topicId: topicId === 'all' ? null : Number(topicId) })
  }, [topicId])

  useEffect(() => {
    if (phase === 'running' && timerRef.current === null) {
      timerRef.current = setInterval(() => setElapsed((e) => e + 1), 1000)
    }
    if (phase !== 'running' && timerRef.current) {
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

  const startTest = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/mcq', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'test', topicId, difficulty, count: Number(count) }),
      })
      if (!res.ok) throw new Error()
      const data: { questions: McqQuestion[]; available: number } = await res.json()
      if (!data.questions.length) {
        alert('No MCQs match this filter.')
        return
      }
      setQuestions(data.questions)
      setCurrent(0)
      setChecks({})
      setChoices({})
      setStreak(0)
      setBestStreak(0)
      setElapsed(0)
      setResult(null)
      setPhase('running')
    } catch {
      alert('Failed to start the test, try again')
    } finally {
      setLoading(false)
    }
  }

  const checkAnswer = useCallback(
    async (choice: number) => {
      const q = questions[current]
      if (!q || checking || checks[q.id]) return
      setChecking(true)
      try {
        const res = await fetch('/api/mcq', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'check', questionId: q.id, choice }),
        })
        if (!res.ok) throw new Error()
        const result: McqCheckResult = await res.json()
        setChecks((c) => ({ ...c, [q.id]: { choice, result } }))
        if (result.correct) {
          setStreak((s) => {
            const ns = s + 1
            setBestStreak((b) => Math.max(b, ns))
            return ns
          })
        } else {
          setStreak(0)
        }
      } catch {
        alert('Could not check the answer — try again')
      } finally {
        setChecking(false)
      }
    },
    [questions, current, checking, checks]
  )

  const answeredCount = useMemo(
    () => (mode === 'practice' ? Object.keys(checks).length : Object.keys(choices).length),
    [mode, checks, choices]
  )

  const practiceScore = useMemo(() => {
    const vals = Object.values(checks)
    return vals.filter((v) => v.result.correct).length
  }, [checks])

  const finish = useCallback(async () => {
    setSubmitting(true)
    try {
      const answers =
        mode === 'exam'
          ? questions.map((q) => ({ questionId: q.id, choice: choices[q.id] ?? null }))
          : questions.map((q) => ({
              questionId: q.id,
              choice: checks[q.id]?.choice ?? null,
            }))
      const res = await fetch('/api/mcq', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'submit', answers, timeTakenSec: elapsed, topicId }),
      })
      if (!res.ok) throw new Error()
      const data: McqSubmitResult = await res.json()
      setResult(data)
      setPhase('result')
      onAttemptSaved()
    } catch {
      alert('Failed to submit — try again')
    } finally {
      setSubmitting(false)
    }
  }, [mode, questions, choices, checks, elapsed, topicId, onAttemptSaved])

  // keyboard shortcuts while running
  useEffect(() => {
    if (phase !== 'running') return
    const onKey = (e: KeyboardEvent) => {
      if (['1', '2', '3', '4'].includes(e.key)) {
        const idx = Number(e.key) - 1
        const q = questions[current]
        if (!q) return
        if (mode === 'practice') checkAnswer(idx)
        else setChoices((c) => ({ ...c, [q.id]: idx }))
      } else if (e.key === 'ArrowRight' || e.key === 'Enter') {
        if (current + 1 < questions.length) setCurrent((c) => c + 1)
      } else if (e.key === 'ArrowLeft') {
        if (current > 0) setCurrent((c) => c - 1)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [phase, current, questions, mode, checkAnswer])

  const mm = String(Math.floor(elapsed / 60)).padStart(2, '0')
  const ss = String(elapsed % 60).padStart(2, '0')
  const q = questions[current]
  const checked = q ? checks[q.id] : undefined

  const optionState = (idx: number): 'idle' | 'chosen' | 'right' | 'wrong' | 'dim' => {
    if (mode === 'practice') {
      if (!checked) return 'idle'
      if (idx === checked.result.correctIndex) return 'right'
      if (idx === checked.choice) return 'wrong'
      return 'dim'
    }
    const chosen = q ? choices[q.id] : undefined
    return chosen === idx ? 'chosen' : 'idle'
  }

  const optionCls: Record<string, string> = {
    idle: 'border-border bg-card hover:border-teal-400 hover:shadow-sm cursor-pointer',
    chosen: 'border-teal-500 bg-teal-50 dark:bg-teal-950/40 ring-1 ring-teal-500 cursor-pointer',
    right: 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 ring-1 ring-emerald-500',
    wrong: 'border-rose-500 bg-rose-50 dark:bg-rose-950/40 ring-1 ring-rose-500',
    dim: 'border-border bg-card opacity-50',
  }

  // ---------------- SETUP ----------------
  if (phase === 'setup') {
    return (
      <div className="space-y-5">
        <div className="text-center">
          <div className="inline-flex p-3 rounded-full bg-gradient-to-br from-teal-500 to-cyan-600 text-white mb-3">
            <ListChecks className="h-6 w-6" />
          </div>
          <h2 className="text-xl font-bold">MCQ Test</h2>
          <p className="text-sm text-muted-foreground mt-1 max-w-md mx-auto">
            Solve multiple-choice questions — Practice for instant explanations, Exam for a real
            timed test.
          </p>
        </div>

        {totalMcqAvailable === 0 ? (
          <div className="max-w-xl mx-auto text-center py-12 rounded-xl border border-dashed">
            <p className="text-4xl mb-3">🧩</p>
            <p className="font-medium mb-1">No MCQs yet</p>
            <p className="text-sm text-muted-foreground">
              MCQ packs (like the SQL 50) appear here automatically.
            </p>
          </div>
        ) : (
          <div className="max-w-xl mx-auto rounded-2xl border bg-card p-5 sm:p-7 space-y-5">
            {/* mode toggle */}
            <div className="grid grid-cols-2 gap-3">
              {(
                [
                  {
                    key: 'practice',
                    title: 'Practice',
                    desc: 'Instant right/wrong + explanation after every question',
                    icon: Zap,
                  },
                  {
                    key: 'exam',
                    title: 'Exam',
                    desc: 'Answer all, navigate freely, submit for the score',
                    icon: Timer,
                  },
                ] as const
              ).map((m) => {
                const Icon = m.icon
                const active = mode === m.key
                return (
                  <button
                    key={m.key}
                    onClick={() => setMode(m.key)}
                    className={`rounded-xl border-2 p-4 text-left transition-all ${
                      active
                        ? 'border-teal-500 bg-teal-50 dark:bg-teal-950/40 shadow-sm'
                        : 'border-border bg-card hover:border-teal-300'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1.5">
                      <Icon className={`h-4 w-4 ${active ? 'text-teal-600 dark:text-teal-400' : 'text-muted-foreground'}`} />
                      <span className="font-bold text-sm">{m.title}</span>
                      {active && <CheckCircle2 className="h-4 w-4 text-teal-600 dark:text-teal-400 ml-auto" />}
                    </div>
                    <p className="text-[11px] leading-relaxed text-muted-foreground">{m.desc}</p>
                  </button>
                )
              })}
            </div>

            <div className="grid sm:grid-cols-3 gap-3">
              <div>
                <label className="text-xs font-medium mb-1.5 block">Topic</label>
                <Select value={topicId} onValueChange={setTopicId}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All MCQs ({totalMcqAvailable})</SelectItem>
                    {mcqTopics.map((t) => (
                      <SelectItem key={t.id} value={String(t.id)}>
                        {t.name} ({t.mcqCount})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-xs font-medium mb-1.5 block">Difficulty</label>
                <Select value={difficulty} onValueChange={setDifficulty}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Mixed</SelectItem>
                    <SelectItem value="EASY">Easy</SelectItem>
                    <SelectItem value="MEDIUM">Medium</SelectItem>
                    <SelectItem value="HARD">Hard</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-xs font-medium mb-1.5 block">Questions</label>
                <Select value={count} onValueChange={setCount}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="5">5 (quick)</SelectItem>
                    <SelectItem value="10">10 (standard)</SelectItem>
                    <SelectItem value="20">20 (serious)</SelectItem>
                    <SelectItem value="50">50 (full pack)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Button
              onClick={startTest}
              disabled={loading}
              className="w-full h-11 bg-gradient-to-r from-teal-500 to-cyan-600 hover:opacity-90 text-white"
            >
              {loading ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : <Play className="h-5 w-5 mr-2" />}
              Start {mode === 'practice' ? 'Practice' : 'Exam'}
            </Button>
            <p className="text-xs text-center text-muted-foreground">
              Tip: use keys <b>1–4</b> to pick an option, <b>← →</b> to move around.
            </p>
          </div>
        )}
      </div>
    )
  }

  // ---------------- RUNNING ----------------
  if (phase === 'running' && q) {
    const isLast = current === questions.length - 1
    return (
      <div className="max-w-2xl mx-auto space-y-4">
        {/* progress row */}
        <div className="flex items-center gap-3">
          <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
            <motion.div
              animate={{ width: `${(answeredCount / questions.length) * 100}%` }}
              className="h-full bg-gradient-to-r from-teal-500 to-cyan-600"
            />
          </div>
          <span className="text-xs font-mono text-muted-foreground whitespace-nowrap">
            {current + 1}/{questions.length}
          </span>
          <Badge variant="outline" className="font-mono gap-1">
            <Timer className="h-3 w-3" /> {mm}:{ss}
          </Badge>
          {mode === 'practice' && streak >= 2 && (
            <Badge className="gap-1 bg-orange-100 text-orange-700 dark:bg-orange-950/60 dark:text-orange-300">
              <Flame className="h-3 w-3" /> {streak}
            </Badge>
          )}
          {mode === 'exam' && (
            <Badge variant="secondary" className="font-mono">
              {answeredCount} answered
            </Badge>
          )}
        </div>

        {/* question */}
        <AnimatePresence mode="wait">
          <motion.div
            key={q.id}
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
            transition={{ duration: 0.18 }}
            className="rounded-2xl border-2 border-teal-500/30 bg-card p-5 sm:p-7"
          >
            <div className="flex flex-wrap gap-2 mb-3">
              <Badge variant="outline" className="text-xs">
                {q.topic.name}
              </Badge>
              <Badge className={`text-xs ${difficultyStyle[q.difficulty] ?? ''}`}>{q.difficulty}</Badge>
            </div>
            <h3 className="text-base sm:text-lg font-bold leading-relaxed mb-4">{q.question}</h3>
            {q.codeExample && (
              <div className="mb-4">
                <CodeBlock code={q.codeExample} />
              </div>
            )}

            <div className="space-y-2.5">
              {[q.optionA, q.optionB, q.optionC, q.optionD].map((opt, idx) => {
                const st = optionState(idx)
                const clickable =
                  (mode === 'practice' && !checked && !checking) ||
                  (mode === 'exam')
                return (
                  <button
                    key={idx}
                    disabled={!clickable}
                    onClick={() =>
                      mode === 'practice' ? checkAnswer(idx) : setChoices((c) => ({ ...c, [q.id]: idx }))
                    }
                    className={`w-full flex items-start gap-3 rounded-xl border-2 px-4 py-3 text-left text-sm leading-relaxed transition-all ${optionCls[st]} ${
                      clickable ? '' : 'cursor-default'
                    }`}
                  >
                    <span
                      className={`shrink-0 mt-0.5 flex h-6 w-6 items-center justify-center rounded-md text-xs font-bold ${
                        st === 'right'
                          ? 'bg-emerald-600 text-white'
                          : st === 'wrong'
                            ? 'bg-rose-600 text-white'
                            : st === 'chosen'
                              ? 'bg-teal-600 text-white'
                              : 'bg-muted text-foreground'
                      }`}
                    >
                      {st === 'right' ? <CheckCircle2 className="h-3.5 w-3.5" /> : st === 'wrong' ? <XCircle className="h-3.5 w-3.5" /> : LETTERS[idx]}
                    </span>
                    <span className="min-w-0">{opt}</span>
                  </button>
                )
              })}
            </div>

            {/* practice feedback */}
            {mode === 'practice' && checked && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className={`mt-4 rounded-xl border p-4 ${
                  checked.result.correct
                    ? 'border-emerald-300 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/30'
                    : 'border-rose-300 bg-rose-50 dark:border-rose-800 dark:bg-rose-950/30'
                }`}
              >
                <p className={`font-bold text-sm mb-2 flex items-center gap-1.5 ${checked.result.correct ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}`}>
                  {checked.result.correct ? (
                    <>
                      <CheckCircle2 className="h-4 w-4" /> Correct!
                    </>
                  ) : (
                    <>
                      <XCircle className="h-4 w-4" /> Answer: {LETTERS[checked.result.correctIndex]}
                    </>
                  )}
                </p>
                {pick(checked.result.explanation, checked.result.explanationHi) && (
                  <p className="text-sm leading-relaxed text-foreground/80">
                    {pick(checked.result.explanation, checked.result.explanationHi)}
                  </p>
                )}
              </motion.div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* nav */}
        <div className="flex items-center justify-between gap-2">
          <Button variant="outline" onClick={() => setCurrent((c) => Math.max(0, c - 1))} disabled={current === 0}>
            <ChevronLeft className="h-4 w-4" /> Prev
          </Button>

          {/* exam palette */}
          {mode === 'exam' && (
            <div className="hidden sm:flex flex-wrap gap-1.5 justify-center">
              {questions.map((qq, i) => (
                <button
                  key={qq.id}
                  onClick={() => setCurrent(i)}
                  className={`h-7 w-7 rounded-md text-[11px] font-bold transition-colors ${
                    i === current
                      ? 'bg-teal-600 text-white'
                      : choices[qq.id] !== undefined
                        ? 'bg-teal-100 text-teal-800 dark:bg-teal-900/60 dark:text-teal-300 hover:bg-teal-200'
                        : 'bg-muted text-muted-foreground hover:bg-muted/70'
                  }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          )}

          {isLast ? (
            <Button
              onClick={finish}
              disabled={submitting || (mode === 'practice' && answeredCount < questions.length)}
              className="bg-gradient-to-r from-teal-500 to-cyan-600 text-white"
            >
              {submitting ? <Loader2 className="h-4 w-4 animate-spin mr-1.5" /> : <Send className="h-4 w-4 mr-1.5" />}
              Submit
            </Button>
          ) : (
            <Button
              variant="outline"
              onClick={() => setCurrent((c) => Math.min(questions.length - 1, c + 1))}
              disabled={mode === 'practice' && !checked && current + 1 > answeredCount}
            >
              Next <ChevronRight className="h-4 w-4" />
            </Button>
          )}
        </div>

        {/* mobile palette (exam) */}
        {mode === 'exam' && (
          <div className="sm:hidden flex flex-wrap gap-1.5 justify-center pt-1">
            {questions.map((qq, i) => (
              <button
                key={qq.id}
                onClick={() => setCurrent(i)}
                className={`h-7 w-7 rounded-md text-[11px] font-bold transition-colors ${
                  i === current
                    ? 'bg-teal-600 text-white'
                    : choices[qq.id] !== undefined
                      ? 'bg-teal-100 text-teal-800 dark:bg-teal-900/60 dark:text-teal-300'
                      : 'bg-muted text-muted-foreground'
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>
        )}

        {mode === 'practice' && (
          <p className="text-xs text-center text-muted-foreground">
            Score so far: <b className="text-foreground">{practiceScore}/{answeredCount}</b>
            {bestStreak >= 3 && (
              <>
                {' '}· Best streak <b className="text-foreground">{bestStreak}</b> 🔥
              </>
            )}
          </p>
        )}
      </div>
    )
  }

  // ---------------- RESULT ----------------
  if (phase === 'result' && result) {
    const p = result.scorePct
    const msg =
      p >= 80
        ? { t: 'Outstanding! 🏆', d: 'You are interview ready at this level.' }
        : p >= 50
          ? { t: 'Good going! 👍', d: 'A bit more practice and you are there.' }
          : { t: 'Keep going! 💪', d: 'Read the explanations below and retake.' }
    const byId = new Map(questions.map((qq) => [qq.id, qq]))

    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-2xl mx-auto space-y-5"
      >
        <div className="rounded-2xl border bg-card p-6 sm:p-8 text-center">
          <div className="inline-flex p-3 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 text-white mb-4">
            <Trophy className="h-8 w-8" />
          </div>
          <h2 className="text-xl font-bold">{msg.t}</h2>
          <p className="text-sm text-muted-foreground mt-1">{msg.d}</p>
          <div className="text-5xl font-bold my-5 bg-gradient-to-r from-teal-600 to-cyan-600 bg-clip-text text-transparent">
            {result.correct}/{result.total}
          </div>
          <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm">
            <span className="text-muted-foreground">
              Score: <b className="text-foreground">{p}%</b>
            </span>
            <span className="text-muted-foreground">
              Time: <b className="text-foreground">
                {String(Math.floor(result.timeTakenSec / 60)).padStart(2, '0')}:
                {String(result.timeTakenSec % 60).padStart(2, '0')}
              </b>
            </span>
            {result.xpGained > 0 && (
              <span className="text-muted-foreground">
                XP: <b className="text-foreground">+{result.xpGained}</b>
              </span>
            )}
          </div>
        </div>

        {/* review */}
        <div className="rounded-2xl border bg-card p-5 sm:p-6">
          <h3 className="font-bold mb-4 flex items-center gap-2">
            <Target className="h-4 w-4 text-teal-600" />
            Review all questions ({result.total})
          </h3>
          <div className="space-y-4 max-h-[28rem] overflow-y-auto pr-1">
            {result.results.map((r, i) => {
              const qq = byId.get(r.questionId)
              if (!qq) return null
              const opts = [qq.optionA, qq.optionB, qq.optionC, qq.optionD]
              return (
                <div
                  key={r.questionId}
                  className={`rounded-xl border-2 p-4 ${
                    r.correct
                      ? 'border-emerald-500/40'
                      : r.choice === null
                        ? 'border-amber-500/40'
                        : 'border-rose-500/40'
                  }`}
                >
                  <p className="font-semibold text-sm mb-2">
                    {i + 1}. {qq.question}
                  </p>
                  <div className="space-y-1.5 mb-2">
                    {opts.map((opt, idx) => (
                      <div
                        key={idx}
                        className={`flex items-start gap-2 text-xs leading-relaxed rounded-lg px-2.5 py-1.5 ${
                          idx === r.correctIndex
                            ? 'bg-emerald-100 dark:bg-emerald-950/50 font-semibold'
                            : idx === r.choice
                              ? 'bg-rose-100 dark:bg-rose-950/50'
                              : 'text-muted-foreground'
                        }`}
                      >
                        <span className="font-bold shrink-0">{LETTERS[idx]}.</span>
                        <span>{opt}</span>
                        {idx === r.correctIndex && (
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0 ml-auto mt-0.5" />
                        )}
                        {idx === r.choice && idx !== r.correctIndex && (
                          <XCircle className="h-3.5 w-3.5 text-rose-600 shrink-0 ml-auto mt-0.5" />
                        )}
                      </div>
                    ))}
                  </div>
                  {r.choice === null && (
                    <p className="text-[11px] font-medium text-amber-600 dark:text-amber-400 mb-1.5">
                      Not answered
                    </p>
                  )}
                  {pick(r.explanation, r.explanationHi) && (
                    <p className="text-xs leading-relaxed text-foreground/75 border-l-2 border-teal-400 pl-3">
                      {pick(r.explanation, r.explanationHi)}
                    </p>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        <div className="flex justify-center gap-3">
          <Button onClick={() => setPhase('setup')} variant="outline">
            <RotateCcw className="h-4 w-4 mr-1.5" /> New Test
          </Button>
        </div>
      </motion.div>
    )
  }

  return null
}
