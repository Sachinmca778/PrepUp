'use client'

import { useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ChevronLeft,
  ChevronRight,
  Shuffle,
  RotateCcw,
  BookCheck,
  Loader2,
  Sparkles,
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
import type { Question, Topic } from './types'

export default function Flashcards({
  questions,
  topics,
  loading,
}: {
  questions: Question[]
  topics: Topic[]
  loading: boolean
}) {
  const [topic, setTopic] = useState('all')
  const [difficulty, setDifficulty] = useState('all')
  const [index, setIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [order, setOrder] = useState<number[] | null>(null)

  const deck = useMemo(() => {
    let list = questions
    if (topic !== 'all') list = list.filter((q) => q.topic.slug === topic)
    if (difficulty !== 'all') list = list.filter((q) => q.difficulty === difficulty)
    return list
  }, [questions, topic, difficulty])

  // agar order deck ke size se match nahi karta (filter/questions change), identity use karo
  const effectiveOrder = order && order.length === deck.length ? order : deck.map((_, i) => i)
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

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
      </div>
    )
  }

  return (
    <div className="space-y-5">
      {/* Header + filters */}
      <div className="rounded-xl border bg-card p-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="flex-1">
            <h2 className="font-bold flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-amber-500" />
              Flashcard Mode — Rapid Revision
            </h2>
            <p className="text-sm text-muted-foreground mt-0.5">
              Card pe click karo — palat jaayega! Interview se pehle isi se revise karo.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Select value={topic} onValueChange={changeTopic}>
              <SelectTrigger className="w-[160px] h-9 text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Topics</SelectItem>
                {topics.map((t) => (
                  <SelectItem key={t.slug} value={t.slug}>
                    {t.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={difficulty} onValueChange={changeDifficulty}>
              <SelectTrigger className="w-[120px] h-9 text-sm">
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
          </div>
        </div>
      </div>

      {deck.length === 0 ? (
        <div className="text-center py-16 rounded-xl border border-dashed">
          <p className="text-4xl mb-3">🃏</p>
          <p className="font-medium">Is filter mein koi card nahi hai</p>
        </div>
      ) : (
        <>
          {/* Progress */}
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">
              Card {safeIndex + 1} / {deck.length}
            </span>
            <div className="flex gap-1">
              {deck.length <= 20 &&
                deck.map((_, i) => (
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
          </div>

          {/* Card */}
          <div className="[perspective:1200px] mx-auto max-w-2xl">
            <AnimatePresence mode="wait">
              <motion.div
                key={current?.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.18 }}
              >
                <button
                  onClick={() => setFlipped(!flipped)}
                  className="relative w-full min-h-[300px] sm:min-h-[340px] block cursor-pointer focus:outline-none"
                  aria-label={flipped ? 'Show question' : 'Show answer'}
                >
                  <motion.div
                    animate={{ rotateY: flipped ? 180 : 0 }}
                    transition={{ duration: 0.45 }}
                    className="relative w-full h-full [transform-style:preserve-3d]"
                    style={{ minHeight: '300px' }}
                  >
                    {/* Front — Question */}
                    <div
                      className={`absolute inset-0 rounded-2xl border-2 border-emerald-600/40 bg-card p-6 sm:p-8 flex flex-col justify-center [backface-visibility:hidden] ${
                        flipped ? 'pointer-events-none' : ''
                      }`}
                    >
                      <Badge variant="outline" className="self-start mb-3 text-xs">
                        {current?.topic.name} · {current?.difficulty}
                      </Badge>
                      <h3 className="text-lg sm:text-xl font-bold leading-relaxed text-center">
                        {current?.question}
                      </h3>
                      <p className="text-xs text-muted-foreground text-center mt-6">
                        👆 Click karo answer dekhne ke liye
                      </p>
                    </div>

                    {/* Back — Answer */}
                    <div
                      className={`absolute inset-0 rounded-2xl border-2 border-amber-500/50 bg-amber-50 dark:bg-amber-950/30 p-5 sm:p-6 overflow-y-auto [backface-visibility:hidden] [transform:rotateY(180deg)] max-h-[420px] ${
                        flipped ? '' : 'pointer-events-none'
                      }`}
                    >
                      <div className="[transform:rotateY(0deg)]">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400 mb-2">
                          Answer
                        </h4>
                        <p className="text-xs sm:text-sm leading-relaxed text-left">
                          {current?.answer}
                        </p>
                        {current?.hinglish && (
                          <div className="mt-3 rounded-lg bg-white/70 dark:bg-black/30 p-3">
                            <p className="text-xs sm:text-sm leading-relaxed text-left italic">
                              🇮🇳 {current.hinglish}
                            </p>
                          </div>
                        )}
                        {current?.codeExample && (
                          <div className="mt-3">
                            <CodeBlock code={current.codeExample} />
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.div>
                </button>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Controls */}
          <div className="flex items-center justify-center gap-3 sm:gap-4">
            <Button variant="outline" size="icon" onClick={prev} aria-label="Previous card">
              <ChevronLeft className="h-5 w-5" />
            </Button>
            <Button
              onClick={() => setFlipped(!flipped)}
              className="px-6 bg-emerald-600 hover:bg-emerald-700"
            >
              <RotateCcw className="h-4 w-4 mr-2" />
              {flipped ? 'Question dekho' : 'Answer dekho'}
            </Button>
            <Button variant="outline" size="icon" onClick={next} aria-label="Next card">
              <ChevronRight className="h-5 w-5" />
            </Button>
          </div>

          <p className="text-center text-xs text-muted-foreground flex items-center justify-center gap-1.5">
            <BookCheck className="h-3.5 w-3.5" />
            Har card ko 2-3 baar dekho — spaced repetition se yaad pakka hota hai
          </p>
        </>
      )}
    </div>
  )
}
