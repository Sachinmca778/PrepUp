'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ChevronLeft,
  ChevronRight,
  Shuffle,
  RotateCcw,
  Loader2,
  Sparkles,
  Volume2,
  ArrowLeftRight,
  CheckCircle2,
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
import DiagramBlock from './DiagramBlock'
import RichContent from './RichContent'
import Highlightable from './highlights'
import { useLang } from './lang'
import { setStudyContext } from './study-context'
import { colorStyle, difficultyStyle, speakText, stopSpeaking } from './helpers'
import type { Question, Topic } from './types'

export default function Flashcards({
  questions,
  topics,
  loading,
  onProgressUpdate,
}: {
  questions: Question[]
  topics: Topic[]
  loading: boolean
  onProgressUpdate?: (questionId: number, status: string) => void
}) {
  const [topic, setTopic] = useState('all')
  const [difficulty, setDifficulty] = useState('all')

  // attribute study time to the selected topic
  useEffect(() => {
    setStudyContext({ topicId: topic === 'all' ? null : Number(topic) })
  }, [topic])

  const [index, setIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const touchStart = useRef<{ x: number; y: number; t: number } | null>(null)
  const { pick } = useLang()
  const [order, setOrder] = useState<number[] | null>(null)
  const [speaking, setSpeaking] = useState(false)
  const [reverse, setReverse] = useState(false)

  // stop audio when leaving the tab
  useEffect(() => () => stopSpeaking(), [])

  const deck = useMemo(() => {
    let list = questions
    if (topic !== 'all') list = list.filter((q) => String(q.topic.id) === topic)
    if (difficulty !== 'all') list = list.filter((q) => q.difficulty === difficulty)
    return list
  }, [questions, topic, difficulty])

  const effectiveOrder =
    order && order.length === deck.length ? order : deck.map((_, i) => i)
  const safeIndex = Math.min(index, Math.max(deck.length - 1, 0))
  const current = deck[effectiveOrder[safeIndex]]

  const changeTopic = (v: string) => {
    setTopic(v)
    setOrder(null)
    setIndex(0)
    setFlipped(false)
  }
  const changeDifficulty = (v: string) => {
    setDifficulty(v)
    setOrder(null)
    setIndex(0)
    setFlipped(false)
  }

  const next = () => {
    setFlipped(false)
    setTimeout(() => setIndex((i) => (i + 1) % deck.length), 150)
  }
  const prev = () => {
    setFlipped(false)
    setTimeout(() => setIndex((i) => (i - 1 + deck.length) % deck.length), 150)
  }
  const shuffle = () => {
    setFlipped(false)
    setTimeout(() => {
      setOrder(deck.map((_, i) => i).sort(() => Math.random() - 0.5))
      setIndex(0)
    }, 150)
  }

  const toggleListen = () => {
    if (speaking) {
      stopSpeaking()
      setSpeaking(false)
      return
    }
    if (!current) return
    const text = flipped ? `${current.question}. ${current.answer}` : current.question
    const ok = speakText(text, () => setSpeaking(false))
    setSpeaking(ok)
  }

  // swipe left/right on touch devices
  const onTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0]
    touchStart.current = { x: t.clientX, y: t.clientY, t: Date.now() }
  }
  const onTouchEnd = (e: React.TouchEvent) => {
    const s = touchStart.current
    touchStart.current = null
    if (!s || deck.length === 0) return
    const t = e.changedTouches[0]
    const dx = t.clientX - s.x
    const dy = t.clientY - s.y
    const dt = Date.now() - s.t
    if (dt > 700 || Math.abs(dx) < 60 || Math.abs(dy) > 50) return
    // ignore swipes that ended in a text selection
    const sel = window.getSelection()
    if (sel && sel.toString().trim().length > 0) return
    if (dx < 0) next()
    else prev()
  }

  // keyboard: arrows to navigate, space/enter to flip
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) return
      // let Radix tabs handle arrows when focus is on a tab
      if (target?.closest('[role=tab]')) return
      // space/enter on a focused button already clicks it natively (e.g. the card itself)
      if ((e.code === 'Space' || e.key === 'Enter') && target?.closest('button')) return
      if (e.key === 'ArrowRight') next()
      else if (e.key === 'ArrowLeft') prev()
      else if (e.code === 'Space' || e.key === 'Enter') {
        e.preventDefault()
        setFlipped((f) => !f)
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  })

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <div className="rounded-xl border bg-card p-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="flex-1">
            <h2 className="font-bold flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-amber-500" />
              Flashcards
            </h2>
            <p className="text-sm text-muted-foreground mt-0.5">
              Click the card to flip. Best for quick revision.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              variant={reverse ? 'default' : 'outline'}
              size="sm"
              className={`h-9 ${reverse ? 'bg-violet-600 hover:bg-violet-700 text-white' : ''}`}
              onClick={() => {
                setReverse(!reverse)
                setFlipped(false)
              }}
              title="Show the answer first — recall the question (great for terms/definitions)"
            >
              <ArrowLeftRight className="h-4 w-4 mr-1.5" />
              Reverse
            </Button>
            <Select value={topic} onValueChange={changeTopic}>
              <SelectTrigger className="w-[150px] h-9 text-sm">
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
            <Select value={difficulty} onValueChange={changeDifficulty}>
              <SelectTrigger className="w-[110px] h-9 text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="EASY">Easy</SelectItem>
                <SelectItem value="MEDIUM">Medium</SelectItem>
                <SelectItem value="HARD">Hard</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="sm" className="h-9" onClick={shuffle}>
              <Shuffle className="h-4 w-4 mr-1.5" /> Shuffle
            </Button>
            <Button
              variant="outline"
              size="sm"
              className={`h-9 ${speaking ? 'border-emerald-500 text-emerald-600' : ''}`}
              onClick={toggleListen}
              disabled={deck.length === 0}
            >
              <Volume2 className={`h-4 w-4 mr-1.5 ${speaking ? 'animate-pulse' : ''}`} />
              {speaking ? 'Stop' : 'Listen'}
            </Button>
          </div>
        </div>
      </div>

      {deck.length === 0 ? (
        <div className="text-center py-16 rounded-xl border border-dashed">
          <p className="text-4xl mb-3">🃏</p>
          <p className="font-medium">No cards for this filter</p>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">
              Card {safeIndex + 1} / {deck.length}
            </span>
            {deck.length <= 20 && (
              <div className="flex gap-1">
                {deck.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      setFlipped(false)
                      setTimeout(() => setIndex(i), 150)
                    }}
                    className={`h-2 w-2 rounded-full transition-colors ${
                      i === safeIndex ? 'bg-emerald-600' : 'bg-muted-foreground/30 hover:bg-muted-foreground/60'
                    }`}
                    aria-label={`Card ${i + 1}`}
                  />
                ))}
              </div>
            )}
          </div>

          <div className="[perspective:1200px] mx-auto max-w-2xl">
            <AnimatePresence mode="wait">
              <motion.div
                key={current?.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.18 }}
              >
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    // don't flip while the user is selecting text to highlight
                    const sel = window.getSelection()
                    if (sel && sel.toString().trim().length > 0) return
                    setFlipped(!flipped)
                  }}
                  onTouchStart={onTouchStart}
                  onTouchEnd={onTouchEnd}
                  className="relative w-full block cursor-pointer focus:outline-none select-text [touch-action:pan-y]"
                  aria-label={flipped ? 'Show question' : 'Show answer'}
                >
                  <motion.div
                    animate={{ rotateY: flipped ? 180 : 0 }}
                    transition={{ duration: 0.45 }}
                    className="relative w-full [transform-style:preserve-3d]"
                    style={{ minHeight: '300px' }}
                  >
                    {/* Front — question (or answer in reverse mode) */}
                    <div
                      className={`absolute inset-0 rounded-2xl border-2 ${reverse ? 'border-amber-500/50 bg-amber-50 dark:bg-amber-950/30' : 'border-emerald-600/40 bg-card'} p-6 sm:p-8 flex flex-col justify-center [backface-visibility:hidden] ${
                        flipped ? 'pointer-events-none' : ''
                      }`}
                    >
                      <div className="flex gap-2 mb-3 justify-center">
                        <Badge variant="outline" className={`text-xs border-0 ${colorStyle(current?.topic.color ?? 'emerald').chip}`}>
                          {current?.topic.name}
                        </Badge>
                        <Badge className={`text-xs ${difficultyStyle[current?.difficulty ?? 'MEDIUM']}`}>
                          {current?.difficulty}
                        </Badge>
                        {current?.progress?.status === 'LEARNED' && (
                          <Badge className="text-xs bg-emerald-600 text-white">✓ Learned</Badge>
                        )}
                        {current?.progress?.status === 'REVISE' && (
                          <Badge className="text-xs bg-amber-600 text-white">↻ Revise</Badge>
                        )}
                        {reverse && (
                          <Badge className="text-xs bg-violet-600 text-white">Reverse</Badge>
                        )}
                      </div>
                      {reverse && current?.memoryHook && (
                        <p className="text-xs text-sky-700 dark:text-sky-300 text-center mb-3">
                          🧠 {current.memoryHook}
                        </p>
                      )}
                      {(() => {
                        const isDsa = current?.topic.category === 'DSA & Problem Solving'
                        if (isDsa && current?.question.includes('—')) {
                          const idx = current.question.indexOf('—')
                          const title = current.question.slice(0, idx).trim()
                          const desc = current.question.slice(idx + 1).trim()
                          return reverse ? (
                            <h3 className="text-lg sm:text-xl font-bold leading-relaxed text-center line-clamp-6">
                              {current?.answer}
                            </h3>
                          ) : (
                            <div className="space-y-2 text-center">
                              <h3 className="text-lg sm:text-xl font-bold leading-relaxed text-center">
                                {title}
                              </h3>
                              <p className="text-xs sm:text-sm text-muted-foreground font-normal leading-relaxed max-w-md mx-auto">
                                {desc}
                              </p>
                            </div>
                          )
                        }
                        return (
                          <h3
                            className={`text-lg sm:text-xl font-bold leading-relaxed text-center ${reverse ? 'line-clamp-6' : ''}`}
                          >
                            {reverse ? current?.answer : current?.question}
                          </h3>
                        )
                      })()}
                      <p className="text-xs text-muted-foreground text-center mt-6">
                        👆 {reverse ? 'Which question is this? Click to flip' : 'Click to flip'}
                      </p>
                    </div>

                    {/* Back — answer (or question in reverse mode) */}
                    <div
                      className={`absolute inset-0 rounded-2xl border-2 ${reverse ? 'border-emerald-600/40 bg-card' : 'border-amber-500/50 bg-amber-50 dark:bg-amber-950/30'} p-5 sm:p-6 overflow-y-auto [backface-visibility:hidden] [transform:rotateY(180deg)] max-h-[420px] ${
                        flipped ? '' : 'pointer-events-none'
                      }`}
                    >
                      <h4 className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400 mb-2">
                        {reverse ? 'The Question' : 'Answer'}
                      </h4>
                      {reverse ? (
                        <p className="text-xs sm:text-sm leading-relaxed text-left font-semibold whitespace-pre-wrap">
                          {current?.question}
                        </p>
                      ) : (
                        <Highlightable
                          questionId={current?.id}
                          field="answer"
                        >
                          <RichContent compact content={current ? pick(current.answer, current.answerHi) : null} />
                        </Highlightable>
                      )}
                      {!reverse && current?.hint && (
                        <div className="mt-3 rounded-lg bg-violet-50 dark:bg-violet-950/40 border border-violet-200 dark:border-violet-900 p-3">
                          <p className="text-xs sm:text-sm leading-relaxed text-left text-violet-900 dark:text-violet-100 whitespace-pre-wrap">
                            👉 {current.hint}
                          </p>
                        </div>
                      )}
                      {!reverse && current?.memoryHook && (
                        <div className="mt-3 rounded-lg bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-900 p-3">
                          <p className="text-xs sm:text-sm leading-relaxed text-left text-sky-900 dark:text-sky-100 whitespace-pre-wrap">
                            🧠 {current.memoryHook}
                          </p>
                        </div>
                      )}
                      {!reverse && pick(current?.explanation, current?.explanationHi) && (
                        <div className="mt-3 rounded-lg bg-white/70 dark:bg-black/30 p-3">
                          <Highlightable
                            questionId={current?.id}
                            field="explanation"
                          >
                            <RichContent
                              compact
                              content={pick(current.explanation, current.explanationHi)}
                              className="text-amber-900 dark:text-amber-100/90"
                            />
                          </Highlightable>
                        </div>
                      )}
                      {!reverse && current?.diagram && (
                        <div className="mt-3">
                          <DiagramBlock diagram={current.diagram} />
                        </div>
                      )}
                      {!reverse && current?.codeExample && (
                        <div className="mt-3">
                          <CodeBlock code={current.codeExample} />
                        </div>
                      )}
                    </div>
                  </motion.div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="flex items-center justify-center gap-3 sm:gap-4">
            <Button variant="outline" size="icon" onClick={prev} aria-label="Previous card">
              <ChevronLeft className="h-5 w-5" />
            </Button>
            <Button onClick={() => setFlipped(!flipped)} className="px-6 bg-emerald-600 hover:bg-emerald-700">
              <RotateCcw className="h-4 w-4 mr-2" />
              {flipped ? 'Question' : 'Answer'}
            </Button>
            <Button variant="outline" size="icon" onClick={next} aria-label="Next card">
              <ChevronRight className="h-5 w-5" />
            </Button>
          </div>

          {onProgressUpdate && current && (
            <div className="flex items-center justify-center gap-2 mt-4 pt-2 border-t border-border/40">
              <span className="text-xs text-muted-foreground mr-1">Mark:</span>
              <Button
                size="sm"
                variant={current.progress?.status === 'LEARNED' ? 'default' : 'outline'}
                className={`h-8 text-xs ${
                  current.progress?.status === 'LEARNED'
                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                    : 'text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800'
                }`}
                onClick={() => onProgressUpdate(current.id, 'LEARNED')}
              >
                <CheckCircle2 className="h-3.5 w-3.5 mr-1" />
                Learned
              </Button>
              <Button
                size="sm"
                variant={current.progress?.status === 'REVISE' ? 'default' : 'outline'}
                className={`h-8 text-xs ${
                  current.progress?.status === 'REVISE'
                    ? 'bg-amber-600 hover:bg-amber-700 text-white'
                    : 'text-amber-700 dark:text-amber-300 border-amber-300 dark:border-amber-800'
                }`}
                onClick={() => onProgressUpdate(current.id, 'REVISE')}
              >
                <RotateCcw className="h-3.5 w-3.5 mr-1" />
                Revise
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
