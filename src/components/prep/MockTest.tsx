'use client'

import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Play,
  Timer,
  Eye,
  CheckCircle2,
  XCircle,
  Trophy,
  RotateCcw,
  Loader2,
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
import RichContent from './RichContent'
import Highlightable from './highlights'
import { useLang } from './lang'
import { difficultyStyle } from './helpers'
import type { Topic } from './types'

type Phase = 'setup' | 'quiz' | 'result'

type QuizQuestion = {
  id: number
  question: string
  answer: string
  answerHi: string | null
  explanation: string | null
  explanationHi: string | null
  codeExample: string | null
  difficulty: string
  topic: { name: string }
}

export default function MockTest({
  topics,
  onAttemptSaved,
}: {
  topics: Topic[]
  onAttemptSaved: () => void
}) {
  const { pick } = useLang()
  const [phase, setPhase] = useState<Phase>('setup')
  const [topicId, setTopicId] = useState('all')
  const [difficulty, setDifficulty] = useState('all')
  const [count, setCount] = useState('10')
  const [quiz, setQuiz] = useState<QuizQuestion[]>([])
  const [current, setCurrent] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const [score, setScore] = useState(0)
  const [wrong, setWrong] = useState<QuizQuestion[]>([])
  const [elapsed, setElapsed] = useState(0)
  const [loading, setLoading] = useState(false)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    if (phase === 'quiz' && timerRef.current === null) {
      timerRef.current = setInterval(() => setElapsed((e) => e + 1), 1000)
    }
    if (phase !== 'quiz' && timerRef.current) {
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

  const startQuiz = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topicId, difficulty, count: Number(count) }),
      })
      if (!res.ok) throw new Error()
      const qs: QuizQuestion[] = await res.json()
      if (qs.length === 0) {
        alert('No questions match this filter. Add questions or change filters.')
        return
      }
      setQuiz(qs)
      setCurrent(0)
      setRevealed(false)
      setScore(0)
      setWrong([])
      setElapsed(0)
      setPhase('quiz')
    } catch {
      alert('Failed to start the test, try again')
    } finally {
      setLoading(false)
    }
  }

  const answer = (knew: boolean) => {
    const q = quiz[current]
    if (!knew) setWrong((w) => [...w, q])
    else setScore((s) => s + 1)

    if (current + 1 < quiz.length) {
      setCurrent((c) => c + 1)
      setRevealed(false)
    } else {
      finish(knew ? score + 1 : score)
    }
  }

  const finish = async (finalScore: number) => {
    setPhase('result')
    try {
      await fetch('/api/quiz', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topicId: topicId !== 'all' ? topicId : null,
          totalQuestions: quiz.length,
          correct: finalScore,
          timeTakenSec: elapsed,
        }),
      })
      onAttemptSaved()
    } catch {
      /* non-blocking */
    }
  }

  const mm = String(Math.floor(elapsed / 60)).padStart(2, '0')
  const ss = String(elapsed % 60).padStart(2, '0')
  const q = quiz[current]

  return (
    <div className="space-y-5">
      {/* SETUP */}
      {phase === 'setup' && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-xl mx-auto rounded-2xl border bg-card p-6 sm:p-8"
        >
          <div className="text-center mb-6">
            <div className="inline-flex p-3 rounded-full bg-gradient-to-br from-rose-500 to-red-600 text-white mb-3">
              <Timer className="h-6 w-6" />
            </div>
            <h2 className="text-xl font-bold">Mock Test</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Timed test — think of the answer, reveal, and honestly mark yourself.
            </p>
          </div>

          {topics.length === 0 ? (
            <p className="text-center text-sm text-muted-foreground py-4">
              Create a topic and add questions first.
            </p>
          ) : (
            <div className="space-y-4">
              <div className="grid sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-medium mb-1.5 block">Topic</label>
                  <Select value={topicId} onValueChange={setTopicId}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Topics</SelectItem>
                      {topics.map((t) => (
                        <SelectItem key={t.id} value={String(t.id)}>
                          {t.name}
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
                      <SelectItem value="15">15 (serious)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Button
                onClick={startQuiz}
                disabled={loading}
                className="w-full h-11 bg-gradient-to-r from-rose-500 to-red-600 hover:opacity-90 text-white"
              >
                {loading ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : <Play className="h-5 w-5 mr-2" />}
                Start Test
              </Button>
              <p className="text-xs text-center text-muted-foreground">
                Tip: say the answer out loud before revealing — that&apos;s real practice.
              </p>
            </div>
          )}
        </motion.div>
      )}

      {/* QUIZ */}
      {phase === 'quiz' && q && (
        <div className="max-w-2xl mx-auto space-y-4">
          <div className="flex items-center gap-3">
            <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
              <motion.div
                animate={{ width: `${((current + 1) / quiz.length) * 100}%` }}
                className="h-full bg-gradient-to-r from-rose-500 to-red-600"
              />
            </div>
            <span className="text-xs font-mono text-muted-foreground">
              {current + 1}/{quiz.length}
            </span>
            <Badge variant="outline" className="font-mono gap-1">
              <Timer className="h-3 w-3" /> {mm}:{ss}
            </Badge>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={q.id}
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
              transition={{ duration: 0.2 }}
              className="rounded-2xl border-2 bg-card p-5 sm:p-7"
            >
              <div className="flex gap-2 mb-3">
                <Badge variant="outline" className="text-xs">
                  {q.topic.name}
                </Badge>
                <Badge className={`text-xs ${difficultyStyle[q.difficulty] ?? ''}`}>{q.difficulty}</Badge>
              </div>
              <h3 className="text-base sm:text-lg font-bold leading-relaxed mb-4">{q.question}</h3>

              {!revealed ? (
                <div className="text-center py-8">
                  <p className="text-sm text-muted-foreground mb-4">
                    Think... then reveal when ready
                  </p>
                  <Button onClick={() => setRevealed(true)} size="lg" variant="outline">
                    <Eye className="h-4 w-4 mr-2" /> Reveal Answer
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="rounded-lg bg-muted/60 p-4">
                    <RichContent content={pick(q.answer, q.answerHi)} />
                  </div>
                  {pick(q.explanation, q.explanationHi) && (
                    <div className="rounded-lg bg-amber-50 dark:bg-amber-950/30 p-4">
                      <RichContent
                        content={pick(q.explanation, q.explanationHi)}
                        className="text-amber-900 dark:text-amber-100/90"
                      />
                    </div>
                  )}
                  {q.codeExample && <CodeBlock code={q.codeExample} />}

                  <div className="grid grid-cols-2 gap-3 pt-2">
                    <Button onClick={() => answer(true)} className="bg-emerald-600 hover:bg-emerald-700 h-11">
                      <CheckCircle2 className="h-4 w-4 mr-1.5" /> I knew it
                    </Button>
                    <Button onClick={() => answer(false)} variant="destructive" className="h-11">
                      <XCircle className="h-4 w-4 mr-1.5" /> Didn&apos;t know
                    </Button>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      )}

      {/* RESULT */}
      {phase === 'result' && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-2xl mx-auto space-y-5"
        >
          <div className="rounded-2xl border bg-card p-6 sm:p-8 text-center">
            <div className="inline-flex p-3 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 text-white mb-4">
              <Trophy className="h-8 w-8" />
            </div>
            {(() => {
              const p = Math.round((score / quiz.length) * 100)
              const msg =
                p >= 80
                  ? { t: 'Outstanding! 🏆', d: 'You are interview ready at this level.' }
                  : p >= 50
                    ? { t: 'Good going! 👍', d: 'A bit more practice and you are there.' }
                    : { t: 'Keep going! 💪', d: 'Review the weak ones and retake.' }
              return (
                <>
                  <h2 className="text-xl font-bold">{msg.t}</h2>
                  <p className="text-sm text-muted-foreground mt-1">{msg.d}</p>
                  <div className="text-5xl font-bold my-5 bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                    {score}/{quiz.length}
                  </div>
                  <div className="flex justify-center gap-6 text-sm">
                    <span className="text-muted-foreground">
                      Score: <b className="text-foreground">{p}%</b>
                    </span>
                    <span className="text-muted-foreground">
                      Time: <b className="text-foreground">{mm}:{ss}</b>
                    </span>
                  </div>
                </>
              )
            })()}
          </div>

          {wrong.length > 0 && (
            <div className="rounded-2xl border bg-card p-5 sm:p-6">
              <h3 className="font-bold mb-4 flex items-center gap-2">
                <XCircle className="h-4 w-4 text-rose-500" />
                Review these ({wrong.length})
              </h3>
              <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
                {wrong.map((w) => (
                  <div key={w.id} className="rounded-lg border p-4">
                    <p className="font-medium text-sm mb-2">{w.question}</p>
                    <Highlightable questionId={w.id} field="answer">
                      <p className="text-xs text-muted-foreground leading-relaxed whitespace-pre-wrap">
                        {w.answer}
                      </p>
                    </Highlightable>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex justify-center gap-3">
            <Button onClick={() => setPhase('setup')} variant="outline">
              <RotateCcw className="h-4 w-4 mr-1.5" /> Another Test
            </Button>
          </div>
        </motion.div>
      )}
    </div>
  )
}
