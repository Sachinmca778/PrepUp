'use client'

import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ChevronDown,
  BookCheck,
  RotateCcw,
  Bookmark,
  Trash2,
  Plus,
  MessageSquareText,
  Pencil,
  Check,
  X,
  Sparkles,
  Lightbulb,
  Hand,
  Copy,
  Loader2,
  Star,
  Eye,
  EyeOff,
  Code2,
  Clock,
  Timer,
  CheckCircle2,
  Archive,
  ArchiveRestore,
  CalendarPlus,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { useToast } from '@/hooks/use-toast'
import CodeBlock from './CodeBlock'
import DiagramBlock from './DiagramBlock'
import RichContent from './RichContent'
import Highlightable from './highlights'
import QuestionFormDialog from './QuestionFormDialog'
import InlineCodeWorkspace, { formatDuration, type CodeProblemItem, type SolveTimeEntry } from './InlineCodeWorkspace'
import { useLang } from './lang'
import { useStealth } from './stealth'
import { colorStyle, difficultyStyle, formatRelativeReviewed } from './helpers'
import type { Question, Topic, Note } from './types'

const statusConfig: Record<string, { label: string; cls: string; icon: React.ElementType }> = {
  LEARNED: { label: 'Learned', cls: 'bg-emerald-600 hover:bg-emerald-700 text-white', icon: BookCheck },
  REVISE: { label: 'Revise', cls: 'bg-amber-600 hover:bg-amber-700 text-white', icon: RotateCcw },
  BOOKMARK: { label: 'Save', cls: 'bg-zinc-700 hover:bg-zinc-800 text-white', icon: Bookmark },
}

const AI_ACTIONS = [
  { key: 'explain', label: 'Explain simply', emoji: '🧑‍🏫' },
  { key: 'mnemonic', label: 'Memory hook', emoji: '🧠' },
  { key: 'analogy', label: 'Analogy', emoji: '🌍' },
  { key: 'example', label: 'Mini example', emoji: '🧪' },
] as const
type AiActionKey = (typeof AI_ACTIONS)[number]['key']

export default function QuestionCard({
  question,
  topics,
  canManage = false,
  onQuestionUpdated,
  onQuestionDeleted,
  onProgressUpdate,
  onNoteAdded,
  onNoteDeleted,
  codeSlug,
  codeProblem = null,
  isCodeSolved = false,
  solveTimeInfo = null,
  onCodeSolved,
  onGoToCodeLab,
  isArchived = false,
  onToggleArchive,
}: {
  question: Question
  topics: Topic[]
  canManage?: boolean
  onQuestionUpdated: (q: Question) => void
  onQuestionDeleted: (id: number) => void
  onProgressUpdate: (questionId: number, status: string, confidence?: 'EASY' | 'MEDIUM' | 'HARD') => void
  onNoteAdded: (q: Question, note: Note) => void
  onNoteDeleted: (q: Question, noteId: number) => void
  codeSlug?: string | null
  codeProblem?: CodeProblemItem | null
  isCodeSolved?: boolean
  solveTimeInfo?: SolveTimeEntry | null
  onCodeSolved?: (key: string, solveTime: SolveTimeEntry | null, problemId: number | null, language: string) => void
  onGoToCodeLab?: (opts?: { tag?: string; slug?: string }) => void
  isArchived?: boolean
  onToggleArchive?: (questionId: number) => void
}) {
  const [open, setOpen] = useState(false)
  const [showSolution, setShowSolution] = useState(false)
  const [showExplanation, setShowExplanation] = useState(false)
  const [recallMode, setRecallMode] = useState(false)
  const [roughAnswer, setRoughAnswer] = useState(() => {
    if (typeof window === 'undefined') return ''
    try {
      return window.localStorage.getItem(`prepup_rough_${question.id}`) ?? ''
    } catch {
      return ''
    }
  })
  const [showCodeEditor, setShowCodeEditor] = useState(false)
  const [showNoteInput, setShowNoteInput] = useState(false)
  const [noteText, setNoteText] = useState('')
  const [editOpen, setEditOpen] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [aiLoading, setAiLoading] = useState<AiActionKey | null>(null)
  const [aiResult, setAiResult] = useState<{ action: AiActionKey; label: string; text: string } | null>(null)
  const [aiApplying, setAiApplying] = useState(false)
  const [starSaving, setStarSaving] = useState(false)
  const [planningTomorrow, setPlanningTomorrow] = useState(false)
  const [plannedTomorrow, setPlannedTomorrow] = useState(false)
  const { pick, lang } = useLang()
  const { stealth } = useStealth()
  const { toast } = useToast()
  const status = question.progress?.status

  const isDsa = question.topic?.category === 'DSA & Problem Solving' || !!codeSlug

  // For DSA questions formatted as "Title (LC X) — description", extract clean title and problem statement
  const { displayTitle, dsaStatement } = useMemo(() => {
    if (isDsa && question.question.includes('—')) {
      const idx = question.question.indexOf('—')
      return {
        displayTitle: question.question.slice(0, idx).trim(),
        dsaStatement: question.question.slice(idx + 1).trim(),
      }
    }
    return {
      displayTitle: question.question,
      dsaStatement: null,
    }
  }, [isDsa, question.question])

  // Non-DSA questions reveal solution immediately when opened unless Recall Mode is enabled.
  // DSA questions require clicking the solution button.
  const shouldShowSolution = isDsa ? showSolution : (!recallMode || showSolution)

  const updateRoughAnswer = (val: string) => {
    setRoughAnswer(val)
    if (typeof window === 'undefined') return
    try {
      if (val.trim()) {
        window.localStorage.setItem(`prepup_rough_${question.id}`, val)
      } else {
        window.localStorage.removeItem(`prepup_rough_${question.id}`)
      }
    } catch {
      /* ignore quota errors */
    }
  }

  const setStatus = (s: string) => {
    onProgressUpdate(question.id, status === s ? 'CLEAR' : s)
  }

  const handleConfidence = (level: 'EASY' | 'MEDIUM' | 'HARD') => {
    onProgressUpdate(question.id, 'LEARNED', level)
    const msg =
      level === 'EASY'
        ? 'Next review scheduled in 7 days'
        : level === 'MEDIUM'
          ? 'Next review scheduled in 3 days'
          : 'Next review scheduled for tomorrow (1 day)'
    toast({ title: `Marked Learned (${level})`, description: msg })
  }

  const addToTomorrowPlan = async () => {
    if (planningTomorrow) return
    setPlanningTomorrow(true)
    try {
      const tom = new Date(Date.now() + 24 * 60 * 60 * 1000)
      const tomorrowStr = `${tom.getFullYear()}-${String(tom.getMonth() + 1).padStart(2, '0')}-${String(tom.getDate()).padStart(2, '0')}`
      const res = await fetch('/api/planner', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date: tomorrowStr,
          title: `Revise: ${displayTitle.slice(0, 120)}`,
          topicId: question.topic.id,
          targetCount: 1,
          kind: 'REVISION',
          refKey: `q-revise-${question.id}-${tomorrowStr}`,
        }),
      })
      if (!res.ok) throw new Error()
      const data = (await res.json()) as { alreadyPlanned?: boolean }
      setPlannedTomorrow(true)
      window.dispatchEvent(new Event('preppup-refresh'))
      toast({
        title: data.alreadyPlanned ? 'Already in Tomorrow’s Plan' : 'Added to Tomorrow’s Plan 📅',
        description: `Revision task added to your Study Planner for ${tomorrowStr}.`,
      })
    } catch {
      toast({ title: 'Could not add to planner', variant: 'destructive' })
    } finally {
      setPlanningTomorrow(false)
    }
  }

  const setStars = async (n: number) => {
    if (starSaving) return
    const next = question.starRating === n ? null : n
    setStarSaving(true)
    try {
      const res = await fetch(`/api/questions/${question.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ starRating: next }),
      })
      if (!res.ok) throw new Error()
      const updated: Question = await res.json()
      onQuestionUpdated(updated)
      toast({ title: next ? `Marked ${n} star${n > 1 ? 's' : ''} — filterable in Questions` : 'Rating cleared' })
    } catch {
      toast({ title: 'Failed to save rating', variant: 'destructive' })
    } finally {
      setStarSaving(false)
    }
  }

  const addNote = async () => {
    if (!noteText.trim()) return
    try {
      const res = await fetch('/api/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ questionId: question.id, content: noteText }),
      })
      if (!res.ok) throw new Error()
      const note = await res.json()
      onNoteAdded(question, note)
      setNoteText('')
      setShowNoteInput(false)
      toast({ title: 'Note added' })
    } catch {
      toast({ title: 'Failed to save note', variant: 'destructive' })
    }
  }

  const deleteNote = async (noteId: number) => {
    try {
      const res = await fetch(`/api/notes?id=${noteId}`, { method: 'DELETE' })
      if (!res.ok) throw new Error()
      onNoteDeleted(question, noteId)
    } catch {
      toast({ title: 'Failed to delete note', variant: 'destructive' })
    }
  }

  const deleteQuestion = async () => {
    try {
      const res = await fetch(`/api/questions/${question.id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error()
      onQuestionDeleted(question.id)
      toast({ title: 'Question deleted' })
    } catch {
      toast({ title: 'Failed to delete', variant: 'destructive' })
    }
  }

  const runAi = async (action: AiActionKey) => {
    setAiLoading(action)
    setAiResult(null)
    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ questionId: question.id, action }),
      })
      if (!res.ok) throw new Error()
      const data = await res.json()
      setAiResult({ action, label: data.label, text: data.text })
    } catch {
      toast({ title: 'AI request failed', description: 'Try again in a moment', variant: 'destructive' })
    } finally {
      setAiLoading(null)
    }
  }

  const applyAiResult = async () => {
    if (!aiResult) return
    setAiApplying(true)
    try {
      const patch: Record<string, string> = {}
      if (aiResult.action === 'mnemonic') {
        patch.memoryHook = aiResult.text
      } else if (aiResult.action === 'explain') {
        patch.explanation = aiResult.text
      } else if (aiResult.action === 'analogy') {
        patch.explanation = question.explanation
          ? `${question.explanation}\n\n🌍 Analogy: ${aiResult.text}`
          : aiResult.text
      } else {
        patch.codeExample = question.codeExample
          ? `${question.codeExample}\n\n// AI example\n${aiResult.text}`
          : aiResult.text
      }
      const res = await fetch(`/api/questions/${question.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      })
      if (!res.ok) throw new Error()
      const updated: Question = await res.json()
      onQuestionUpdated(updated)
      toast({ title: 'Saved to this question ✓' })
      setAiResult(null)
    } catch {
      toast({ title: 'Could not save AI result', variant: 'destructive' })
    } finally {
      setAiApplying(false)
    }
  }

  const cs = colorStyle(question.topic.color)

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={`rounded-xl border bg-card shadow-sm overflow-hidden ${
        status === 'LEARNED'
          ? 'border-emerald-500/50'
          : status === 'REVISE'
            ? 'border-amber-500/50'
            : 'border-border'
      }`}
    >
      <div className="p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <Badge variant="outline" className={`text-xs font-medium border-0 ${cs.chip}`}>
            {question.topic.name}
          </Badge>
          <Badge className={`text-xs ${difficultyStyle[question.difficulty]}`}>
            {question.difficulty}
          </Badge>
          {status === 'LEARNED' && <Badge className="text-xs bg-emerald-600 text-white">✓ Learned</Badge>}
          {status === 'REVISE' && <Badge className="text-xs bg-amber-600 text-white">↻ Revise</Badge>}
          {status === 'BOOKMARK' && <Badge className="text-xs bg-zinc-700 text-white">★ Saved</Badge>}
          {(isCodeSolved || solveTimeInfo) && (
            <Badge
              variant="outline"
              title={
                solveTimeInfo
                  ? `Best: ${formatDuration(solveTimeInfo.bestSec)} · Last: ${formatDuration(solveTimeInfo.lastSec)} (${solveTimeInfo.attempts} solve${solveTimeInfo.attempts > 1 ? 's' : ''})`
                  : 'Code solved'
              }
              className="text-[11px] font-semibold border-0 bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300 gap-1"
            >
              {solveTimeInfo ? (
                <>
                  <Timer className="h-3 w-3 text-sky-600 dark:text-sky-400" />
                  <span>Best: {formatDuration(solveTimeInfo.bestSec)}</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                  <span>Coded</span>
                </>
              )}
            </Badge>
          )}
          {question.progress?.lastReviewedAt && (
            <Badge
              variant="outline"
              title={new Date(question.progress.lastReviewedAt).toLocaleString()}
              className="text-[11px] font-normal border-border/80 text-muted-foreground gap-1 bg-muted/40"
            >
              <Clock className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
              <span>Reviewed: {formatRelativeReviewed(question.progress.lastReviewedAt)}</span>
            </Badge>
          )}
          {!stealth && question.starRating != null && question.starRating > 0 && (
            <Badge className="text-xs bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-300 border-0 gap-0.5">
              {Array.from({ length: question.starRating }).map((_, i) => (
                <Star key={i} className="h-3 w-3 fill-amber-500 text-amber-500" />
              ))}
            </Badge>
          )}
          {question.tags &&
            question.tags
              .split(',')
              .map((t) => t.trim())
              .filter(Boolean)
              .slice(0, 3)
              .map((t) => {
                const low = t.toLowerCase()
                if (low === 'most-asked' && !stealth) {
                  return (
                    <Badge
                      key={t}
                      variant="outline"
                      className="text-[11px] bg-rose-50 dark:bg-rose-950/60 border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300 font-semibold"
                    >
                      🔥 Most Asked
                    </Badge>
                  )
                }
                if (low === '3-yoe' && !stealth) {
                  return (
                    <Badge
                      key={t}
                      variant="outline"
                      className="text-[11px] bg-indigo-50 dark:bg-indigo-950/60 border-indigo-300 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 font-semibold"
                    >
                      💼 3+ YOE
                    </Badge>
                  )
                }
                return (
                  <Badge
                    key={t}
                    variant="outline"
                    className="text-[11px] border-teal-300 dark:border-teal-800 text-teal-700 dark:text-teal-300"
                  >
                    #{low === 'most-asked' && stealth ? 'core-reference' : low === '3-yoe' && stealth ? 'senior-ref' : t}
                  </Badge>
                )
              })}
          {question.progress && question.progress.box > 0 && (
            <span className="text-xs text-muted-foreground">Box {question.progress.box}/5</span>
          )}
        </div>

        <button
          onClick={() => {
            setOpen(!open)
            if (open && isDsa) setShowSolution(false) // collapse → solution phir se hide (recall practice)
          }}
          className="w-full flex items-start justify-between gap-3 text-left group"
          aria-expanded={open}
        >
          <h3 className="font-semibold text-sm sm:text-base leading-relaxed group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
            {displayTitle}
          </h3>
          <ChevronDown
            className={`h-5 w-5 shrink-0 mt-0.5 text-muted-foreground transition-transform duration-300 ${
              open ? 'rotate-180 text-emerald-600' : ''
            }`}
          />
        </button>
      </div>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <div className="px-4 sm:px-5 pb-5 space-y-4 border-t pt-4">
              {dsaStatement && (
                <div
                  className={`rounded-lg bg-muted/60 border border-border/70 p-3 text-xs sm:text-sm text-foreground/90 leading-relaxed whitespace-pre-wrap ${
                    question.tags?.includes('patterns') ? 'font-mono' : ''
                  }`}
                >
                  <span className="font-sans text-[11px] font-bold uppercase tracking-wider text-muted-foreground block mb-1">
                    Problem Statement
                  </span>
                  {dsaStatement}
                </div>
              )}

              {/* SOLUTION REVEAL & ACTIVE RECALL GATE */}
              {(isDsa || recallMode) && (
                <div className="space-y-3">
                  {!showSolution ? (
                    <div className="space-y-3">
                      <div className="rounded-xl border border-amber-200/80 dark:border-amber-900/60 bg-amber-50/60 dark:bg-amber-950/20 p-3 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <label
                            htmlFor={`rough-ans-${question.id}`}
                            className="text-xs font-semibold text-amber-800 dark:text-amber-300 flex items-center gap-1.5"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Write Your Rough Answer (optional)
                          </label>
                          {roughAnswer.trim().length > 0 && (
                            <button
                              type="button"
                              onClick={() => updateRoughAnswer('')}
                              className="text-[11px] text-muted-foreground hover:text-foreground inline-flex items-center gap-0.5"
                            >
                              <X className="h-3 w-3" /> Clear
                            </button>
                          )}
                        </div>
                        <textarea
                          id={`rough-ans-${question.id}`}
                          rows={3}
                          value={roughAnswer}
                          onChange={(e) => updateRoughAnswer(e.target.value)}
                          placeholder="Jot down your approach or key points in 2-3 lines before revealing the solution, then compare side-by-side!"
                          className="w-full rounded-lg border bg-background px-3 py-2 text-xs sm:text-sm outline-none focus:ring-2 focus:ring-amber-400/50 resize-y"
                        />
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <button
                          onClick={() => setShowSolution(true)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-4 py-2 transition-colors"
                        >
                          <Eye className="h-4 w-4" /> Show Solution
                        </button>
                        {isDsa && (
                          <button
                            onClick={() => setShowCodeEditor((v) => !v)}
                            className={`inline-flex items-center gap-1.5 rounded-lg text-white text-xs font-bold px-4 py-2 transition-colors ${
                              showCodeEditor ? 'bg-zinc-700 hover:bg-zinc-600' : 'bg-sky-600 hover:bg-sky-500'
                            }`}
                          >
                            <Code2 className="h-4 w-4" />
                            {showCodeEditor ? 'Close Code Editor' : 'Write & Run Code'}
                          </button>
                        )}
                      </div>
                      <p className="text-[11px] text-muted-foreground">
                        {isDsa
                          ? 'Think or draft your approach above before revealing the solution, or write and submit code inline with the built-in stopwatch.'
                          : 'Try recalling and writing your answer above, then click Show Solution to compare side-by-side.'}
                      </p>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <button
                        onClick={() => setShowSolution(false)}
                        className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-muted-foreground hover:text-foreground transition-colors"
                      >
                        <EyeOff className="h-3.5 w-3.5" /> Hide Solution (test recall)
                      </button>
                      {isDsa && (
                        <button
                          onClick={() => setShowCodeEditor((v) => !v)}
                          className={`inline-flex items-center gap-1.5 rounded-lg text-xs font-semibold px-3 py-1.5 transition-colors ${
                            showCodeEditor
                              ? 'bg-zinc-200 dark:bg-zinc-800 text-foreground'
                              : 'bg-sky-600 hover:bg-sky-500 text-white'
                          }`}
                        >
                          <Code2 className="h-3.5 w-3.5" />
                          {showCodeEditor ? 'Close Editor' : 'Write & Run Code Here'}
                        </button>
                      )}
                    </div>
                  )}

                  {isDsa && showCodeEditor && (
                    <InlineCodeWorkspace
                      questionId={question.id}
                      questionTitle={displayTitle}
                      problem={codeProblem}
                      isSolved={isCodeSolved}
                      solveTimeInfo={solveTimeInfo}
                      isLearned={status === 'LEARNED'}
                      onMarkLearned={() => {
                        if (status !== 'LEARNED') onProgressUpdate(question.id, 'LEARNED')
                      }}
                      onSolvedUpdated={(key, solveTime, problemId, language) => {
                        onCodeSolved?.(key, solveTime, problemId, language)
                      }}
                      onOpenFullLab={codeSlug && onGoToCodeLab ? (slug) => onGoToCodeLab({ slug }) : undefined}
                    />
                  )}
                </div>
              )}

              {shouldShowSolution && (
                <>
              {isDsa && question.codeExample ? (
                <>
                  {/* DSA: Show ONLY Code Solution by default (side-by-side with Rough Answer if written) */}
                  <div className={roughAnswer.trim().length > 0 ? 'grid gap-4 md:grid-cols-2 items-start' : ''}>
                    {roughAnswer.trim().length > 0 && (
                      <div className="rounded-xl border border-amber-200 dark:border-amber-900/70 bg-amber-50/50 dark:bg-amber-950/20 p-3.5 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300 flex items-center gap-1.5">
                            <Pencil className="h-3.5 w-3.5" /> Your Rough Answer
                          </h4>
                          <button
                            type="button"
                            onClick={() => updateRoughAnswer('')}
                            className="text-[11px] text-muted-foreground hover:text-foreground inline-flex items-center gap-0.5"
                          >
                            <X className="h-3 w-3" /> Clear
                          </button>
                        </div>
                        <p className="text-xs sm:text-sm text-foreground/90 whitespace-pre-wrap leading-relaxed">
                          {roughAnswer}
                        </p>
                      </div>
                    )}
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                          Code Solution
                        </h4>
                        <button
                          type="button"
                          onClick={() => setShowExplanation((v) => !v)}
                          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
                            showExplanation
                              ? 'border-amber-400 bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-700'
                              : 'border-border bg-muted hover:bg-muted/80 text-foreground'
                          }`}
                        >
                          <Lightbulb className="h-3.5 w-3.5 text-amber-500" />
                          {showExplanation ? 'Hide Explanation' : 'Show Explanation'}
                        </button>
                      </div>
                      <CodeBlock code={question.codeExample} />
                    </div>
                  </div>

                  {/* DSA Explanation (only shown when user clicks "Explanation Dekho") */}
                  {showExplanation && (
                    <div className="space-y-4 pt-2 border-t border-dashed">
                      <div>
                        <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-2 flex items-center gap-2">
                          Approach / Answer
                          {lang === 'hi' && question.answerHi && (
                            <span className="normal-case tracking-normal rounded-full bg-violet-100 dark:bg-violet-950 text-violet-700 dark:text-violet-300 px-2 py-0.5 text-[10px] font-semibold">
                              हिं Hinglish
                            </span>
                          )}
                        </h4>
                        <Highlightable questionId={question.id} field="answer" meta>
                          <RichContent content={pick(question.answer, question.answerHi)} className="text-foreground/90" />
                        </Highlightable>
                      </div>

                      {pick(question.explanation, question.explanationHi) && (
                        <div className="rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 p-3 sm:p-4">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400 mb-2">
                            {lang === 'hi' && question.explanationHi ? 'Simple Samjhaana (Hinglish)' : 'Simple Explanation'}
                          </h4>
                          <Highlightable questionId={question.id} field="explanation">
                            <RichContent
                              content={pick(question.explanation, question.explanationHi)}
                              className="text-amber-900 dark:text-amber-100/90"
                            />
                          </Highlightable>
                        </div>
                      )}

                      {question.diagram && <DiagramBlock diagram={question.diagram} />}

                      {question.memoryHook && (
                        <div className="rounded-lg bg-sky-50 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-900/50 p-3 sm:p-4">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-sky-700 dark:text-sky-400 mb-2 flex items-center gap-1.5">
                            <Lightbulb className="h-3.5 w-3.5" />
                            Memory Hook
                          </h4>
                          <p className="text-sm leading-relaxed text-sky-900 dark:text-sky-100/90 whitespace-pre-wrap">
                            🧠 {question.memoryHook}
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </>
              ) : (
                <>
              <div className={roughAnswer.trim().length > 0 ? 'grid gap-4 md:grid-cols-2 items-start' : ''}>
                {roughAnswer.trim().length > 0 && (
                  <div className="rounded-xl border border-amber-200 dark:border-amber-900/70 bg-amber-50/50 dark:bg-amber-950/20 p-3.5 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300 flex items-center gap-1.5">
                        <Pencil className="h-3.5 w-3.5" /> Your Rough Answer
                      </h4>
                      <button
                        type="button"
                        onClick={() => updateRoughAnswer('')}
                        className="text-[11px] text-muted-foreground hover:text-foreground inline-flex items-center gap-0.5"
                      >
                        <X className="h-3 w-3" /> Clear
                      </button>
                    </div>
                    <p className="text-xs sm:text-sm text-foreground/90 whitespace-pre-wrap leading-relaxed">
                      {roughAnswer}
                    </p>
                  </div>
                )}

                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-2">
                      {roughAnswer.trim().length > 0 ? 'Actual Solution' : 'Answer'}
                      {lang === 'hi' && question.answerHi && (
                        <span className="normal-case tracking-normal rounded-full bg-violet-100 dark:bg-violet-950 text-violet-700 dark:text-violet-300 px-2 py-0.5 text-[10px] font-semibold">
                          हिं Hinglish
                        </span>
                      )}
                    </h4>
                    {!isDsa && !recallMode && (
                      <button
                        type="button"
                        onClick={() => {
                          setRecallMode(true)
                          setShowSolution(false)
                        }}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-700 dark:text-amber-300 hover:underline"
                      >
                        <Pencil className="h-3 w-3" /> Practice Recall
                      </button>
                    )}
                  </div>
                  <Highlightable
                    questionId={question.id}
                    field="answer"
                    meta
                  >
                    <RichContent content={pick(question.answer, question.answerHi)} className="text-foreground/90" />
                  </Highlightable>
                </div>
              </div>

              {pick(question.explanation, question.explanationHi) && (
                <div className="rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 p-3 sm:p-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400 mb-2">
                    {lang === 'hi' && question.explanationHi ? 'Simple Samjhaana (Hinglish)' : 'Simple Explanation'}
                  </h4>
                  <Highlightable
                    questionId={question.id}
                    field="explanation"
                  >
                    <RichContent
                      content={pick(question.explanation, question.explanationHi)}
                      className="text-amber-900 dark:text-amber-100/90"
                    />
                  </Highlightable>
                </div>
              )}

              {question.diagram && <DiagramBlock diagram={question.diagram} />}
                </>
              )}
                </>
              )}

              {question.hint && (
                <div className="rounded-lg bg-violet-50 dark:bg-violet-950/30 border border-violet-200 dark:border-violet-900/50 p-3 sm:p-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-violet-700 dark:text-violet-400 mb-2 flex items-center gap-1.5">
                    <Hand className="h-3.5 w-3.5" />
                    Hint
                  </h4>
                  <p className="text-sm leading-relaxed text-violet-900 dark:text-violet-100/90 whitespace-pre-wrap">
                    {question.hint}
                  </p>
                </div>
              )}

              {shouldShowSolution && !(isDsa && question.codeExample) && (
                <>
              {question.memoryHook && (
                <div className="rounded-lg bg-sky-50 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-900/50 p-3 sm:p-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-sky-700 dark:text-sky-400 mb-2 flex items-center gap-1.5">
                    <Lightbulb className="h-3.5 w-3.5" />
                    Memory Hook
                  </h4>
                  <p className="text-sm leading-relaxed text-sky-900 dark:text-sky-100/90 whitespace-pre-wrap">
                    🧠 {question.memoryHook}
                  </p>
                </div>
              )}

              {question.codeExample && (
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-2">
                    Code
                  </h4>
                  <CodeBlock code={question.codeExample} />
                </div>
              )}
                </>
              )}

              {/* Confidence Check + 1-Click Tomorrow Plan */}
              {shouldShowSolution && (
                <div className="rounded-xl border bg-muted/30 px-3 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs font-semibold text-muted-foreground mr-1">
                      Confidence:
                    </span>
                    <button
                      type="button"
                      onClick={() => handleConfidence('EASY')}
                      className="rounded-md border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 px-2 py-1 text-[11px] font-semibold transition-colors"
                    >
                      Easy (7d)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleConfidence('MEDIUM')}
                      className="rounded-md border border-sky-300 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300 hover:bg-sky-100 dark:hover:bg-sky-900/60 px-2 py-1 text-[11px] font-semibold transition-colors"
                    >
                      Medium (3d)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleConfidence('HARD')}
                      className="rounded-md border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-900/60 px-2 py-1 text-[11px] font-semibold transition-colors"
                    >
                      Hard (1d)
                    </button>
                    {question.progress?.nextReviewAt && (
                      <span className="text-[10px] text-muted-foreground ml-1">
                        Next: {new Date(question.progress.nextReviewAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}
                      </span>
                    )}
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant={plannedTomorrow ? 'secondary' : 'outline'}
                    disabled={planningTomorrow}
                    onClick={addToTomorrowPlan}
                    className={`h-7 text-xs ${
                      plannedTomorrow
                        ? 'border-violet-400 bg-violet-50 text-violet-700 dark:bg-violet-950/50 dark:text-violet-300'
                        : 'border-violet-300 dark:border-violet-800 text-violet-700 dark:text-violet-300 hover:bg-violet-50 dark:hover:bg-violet-950/40'
                    }`}
                  >
                    <CalendarPlus className="h-3.5 w-3.5 mr-1" />
                    {plannedTomorrow ? '✓ Added to Tomorrow’s Plan' : 'Revise Tomorrow'}
                  </Button>
                </div>
              )}

              {/* importance rating */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
                  <Star className="h-3.5 w-3.5 text-amber-500" />
                  My rating:
                </span>
                <div className="flex gap-0.5">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      onClick={() => setStars(n)}
                      disabled={starSaving}
                      className="p-0.5 rounded transition-transform hover:scale-125 disabled:opacity-50"
                      aria-label={`Rate ${n} star${n > 1 ? 's' : ''}`}
                      title={n === 5 ? '5 stars — must revise before interview' : `${n} star${n > 1 ? 's' : ''}`}
                    >
                      <Star
                        className={`h-[18px] w-[18px] transition-colors ${
                          (question.starRating ?? 0) >= n
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-muted-foreground/40 hover:text-amber-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
                <span className="text-[11px] text-muted-foreground">
                  {question.starRating
                    ? question.starRating >= 4
                      ? 'High priority — shows in 4★+ filter'
                      : 'Rated — filterable in Questions'
                    : 'Mark importance (1–5) — filter them later'}
                </span>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                {Object.entries(statusConfig).map(([key, cfg]) => {
                  const Icon = cfg.icon
                  const active = status === key
                  return (
                    <Button
                      key={key}
                      size="sm"
                      className={`h-8 text-xs ${active ? cfg.cls : 'bg-muted hover:bg-muted/80 text-foreground'}`}
                      onClick={() => setStatus(key)}
                    >
                      <Icon className="h-3.5 w-3.5 mr-1" />
                      {cfg.label}
                    </Button>
                  )
                })}
                <Button size="sm" variant="outline" className="h-8 text-xs" onClick={() => setShowNoteInput(!showNoteInput)}>
                  <MessageSquareText className="h-3.5 w-3.5 mr-1" />
                  Note
                </Button>
                {onToggleArchive && (
                  <Button
                    size="sm"
                    variant={isArchived ? 'default' : 'outline'}
                    className={`h-8 text-xs ${
                      isArchived
                        ? 'bg-amber-600 hover:bg-amber-500 text-white'
                        : 'text-muted-foreground hover:text-amber-700 dark:hover:text-amber-300'
                    }`}
                    onClick={() => onToggleArchive(question.id)}
                    title={isArchived ? 'Restore question to active study' : 'Archive question for later'}
                  >
                    {isArchived ? (
                      <>
                        <ArchiveRestore className="h-3.5 w-3.5 mr-1" /> Unarchive
                      </>
                    ) : (
                      <>
                        <Archive className="h-3.5 w-3.5 mr-1" /> Archive
                      </>
                    )}
                  </Button>
                )}
                {canManage && (
                  <Button size="sm" variant="outline" className="h-8 text-xs" onClick={() => setEditOpen(true)}>
                    <Pencil className="h-3.5 w-3.5 mr-1" />
                    Edit
                  </Button>
                )}
                {canManage && (confirmDelete ? (
                  <span className="flex items-center gap-1">
                    <Button size="sm" className="h-8 text-xs bg-rose-600 hover:bg-rose-700 text-white" onClick={deleteQuestion}>
                      <Check className="h-3.5 w-3.5 mr-1" /> Confirm
                    </Button>
                    <Button size="sm" variant="outline" className="h-8 text-xs" onClick={() => setConfirmDelete(false)}>
                      <X className="h-3.5 w-3.5" />
                    </Button>
                  </span>
                ) : (
                  <Button size="sm" variant="outline" className="h-8 text-xs text-rose-600 border-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950" onClick={() => setConfirmDelete(true)}>
                    <Trash2 className="h-3.5 w-3.5 mr-1" />
                    Delete
                  </Button>
                ))}
              </div>

              {showNoteInput && (
                <div className="space-y-2">
                  <Textarea
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                    placeholder="Your note for this question..."
                    rows={2}
                  />
                  <Button size="sm" onClick={addNote} className="text-xs">
                    <Plus className="h-3.5 w-3.5 mr-1" /> Save Note
                  </Button>
                </div>
              )}

              {question.notes.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    My Notes ({question.notes.length})
                  </h4>
                  {question.notes.map((n) => (
                    <div key={n.id} className="flex items-start justify-between gap-2 rounded-lg bg-muted/60 p-3 text-sm">
                      <p className="leading-relaxed whitespace-pre-wrap">{n.content}</p>
                      <button
                        onClick={() => deleteNote(n.id)}
                        className="text-muted-foreground hover:text-rose-500 transition-colors shrink-0"
                        aria-label="Delete note"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* AI Assist (library owner only — results are saved into the shared bank) */}
              {canManage && (
              <div className="rounded-xl border border-violet-200 dark:border-violet-900 bg-violet-50/50 dark:bg-violet-950/20 p-3 sm:p-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-violet-700 dark:text-violet-300 mb-2.5 flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5" />
                  AI Study Buddy
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {AI_ACTIONS.map((a) => (
                    <button
                      key={a.key}
                      onClick={() => runAi(a.key)}
                      disabled={aiLoading !== null}
                      className="flex flex-col items-center gap-1 rounded-lg border bg-white dark:bg-background px-2 py-2.5 text-xs font-medium hover:border-violet-400 hover:shadow-sm transition-all disabled:opacity-50"
                    >
                      {aiLoading === a.key ? (
                        <Loader2 className="h-4 w-4 animate-spin text-violet-500" />
                      ) : (
                        <span className="text-base">{a.emoji}</span>
                      )}
                      {a.label}
                    </button>
                  ))}
                </div>
                {aiResult && (
                  <div className="mt-3 rounded-lg border border-violet-300 dark:border-violet-800 bg-white dark:bg-background p-3">
                    <p className="text-[11px] font-bold text-violet-600 dark:text-violet-300 mb-1.5">
                      {aiResult.label}
                    </p>
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">{aiResult.text}</p>
                    <div className="flex flex-wrap gap-2 mt-3">
                      <Button size="sm" className="h-8 text-xs bg-violet-600 hover:bg-violet-700 text-white" onClick={applyAiResult} disabled={aiApplying}>
                        {aiApplying ? <Loader2 className="h-3 w-3 animate-spin mr-1" /> : <Check className="h-3 w-3 mr-1" />}
                        {aiResult.action === 'mnemonic' ? 'Save as Memory Hook' : aiResult.action === 'explain' ? 'Save as Explanation' : 'Add to question'}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-8 text-xs"
                        onClick={() => {
                          navigator.clipboard?.writeText(aiResult.text)
                          toast({ title: 'Copied' })
                        }}
                      >
                        <Copy className="h-3 w-3 mr-1" /> Copy
                      </Button>
                      <Button size="sm" variant="ghost" className="h-8 text-xs" onClick={() => setAiResult(null)}>
                        <X className="h-3 w-3 mr-1" /> Dismiss
                      </Button>
                    </div>
                  </div>
                )}
              </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {editOpen && (
        <QuestionFormDialog
          topics={topics}
          initial={question}
          onClose={() => setEditOpen(false)}
          onSaved={(q) => {
            setEditOpen(false)
            onQuestionUpdated(q)
          }}
        />
      )}
    </motion.div>
  )
}
