'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ChevronDown,
  BookCheck,
  RotateCcw,
  Bookmark,
  Trash2,
  Plus,
  MessageSquareText,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { useToast } from '@/hooks/use-toast'
import CodeBlock from './CodeBlock'
import type { Question } from './types'

const difficultyStyle: Record<string, string> = {
  EASY: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300',
  MEDIUM: 'bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-300',
  HARD: 'bg-rose-100 text-rose-800 dark:bg-rose-900/60 dark:text-rose-300',
}

const statusConfig: Record<string, { label: string; cls: string; icon: React.ElementType }> = {
  LEARNED: {
    label: 'Learned',
    cls: 'bg-emerald-600 hover:bg-emerald-700 text-white',
    icon: BookCheck,
  },
  REVISE: {
    label: 'Revise',
    cls: 'bg-amber-600 hover:bg-amber-700 text-white',
    icon: RotateCcw,
  },
  BOOKMARK: {
    label: 'Bookmark',
    cls: 'bg-zinc-700 hover:bg-zinc-800 text-white',
    icon: Bookmark,
  },
}

export default function QuestionCard({
  question,
  onProgressUpdate,
  onNoteAdded,
  onNoteDeleted,
  onQuestionDeleted,
}: {
  question: Question
  onProgressUpdate: (questionId: number, status: string) => void
  onNoteAdded: (q: Question, note: any) => void
  onNoteDeleted: (q: Question, noteId: number) => void
  onQuestionDeleted: (questionId: number) => void
}) {
  const [open, setOpen] = useState(false)
  const [showNoteInput, setShowNoteInput] = useState(false)
  const [noteText, setNoteText] = useState('')
  const { toast } = useToast()
  const status = question.progress?.status

  const setStatus = (s: string) => {
    onProgressUpdate(question.id, status === s ? 'CLEAR' : s)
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
      toast({ title: 'Note added ✓', description: 'Aapka note save ho gaya' })
    } catch {
      toast({ title: 'Error', description: 'Note save nahi hua', variant: 'destructive' })
    }
  }

  const deleteNote = async (noteId: number) => {
    try {
      const res = await fetch(`/api/notes?id=${noteId}`, { method: 'DELETE' })
      if (!res.ok) throw new Error()
      onNoteDeleted(question, noteId)
    } catch {
      toast({ title: 'Error', description: 'Note delete nahi hua', variant: 'destructive' })
    }
  }

  const deleteQuestion = async () => {
    try {
      const res = await fetch(`/api/questions/${question.id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error()
      onQuestionDeleted(question.id)
      toast({ title: 'Question deleted' })
    } catch {
      toast({ title: 'Error', description: 'Sirf custom questions delete ho sakte hain', variant: 'destructive' })
    }
  }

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
      {/* Question header */}
      <div className="p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <Badge variant="outline" className="text-xs font-medium">
            {question.topic.name}
          </Badge>
          <Badge className={`text-xs ${difficultyStyle[question.difficulty]}`}>
            {question.difficulty}
          </Badge>
          {question.isCustom && (
            <Badge className="text-xs bg-violet-100 text-violet-800 dark:bg-violet-900/60 dark:text-violet-300">
              Custom
            </Badge>
          )}
          {status === 'LEARNED' && (
            <Badge className="text-xs bg-emerald-600 text-white">✓ Learned</Badge>
          )}
          {status === 'REVISE' && (
            <Badge className="text-xs bg-amber-600 text-white">↻ Revise</Badge>
          )}
          {status === 'BOOKMARK' && (
            <Badge className="text-xs bg-zinc-700 text-white">★ Saved</Badge>
          )}
          {question.progress && (
            <span className="text-xs text-muted-foreground">
              {question.progress.revisionCount}× revised
            </span>
          )}
        </div>

        <button
          onClick={() => setOpen(!open)}
          className="w-full flex items-start justify-between gap-3 text-left group"
          aria-expanded={open}
        >
          <h3 className="font-semibold text-sm sm:text-base leading-relaxed group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
            {question.question}
          </h3>
          <ChevronDown
            className={`h-5 w-5 shrink-0 mt-0.5 text-muted-foreground transition-transform duration-300 ${
              open ? 'rotate-180 text-emerald-600' : ''
            }`}
          />
        </button>
      </div>

      {/* Answer section */}
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <div className="px-4 sm:px-5 pb-5 space-y-4 border-t pt-4">
              {/* English answer */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-2">
                  Answer (Interview Ready)
                </h4>
                <p className="text-sm leading-relaxed text-foreground/90">{question.answer}</p>
              </div>

              {/* Hinglish explanation */}
              {question.hinglish && (
                <div className="rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 p-3 sm:p-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400 mb-2">
                    Desi Style Explanation (Hinglish)
                  </h4>
                  <p className="text-sm leading-relaxed text-amber-900 dark:text-amber-100/90">
                    {question.hinglish}
                  </p>
                </div>
              )}

              {/* Code example */}
              {question.codeExample && (
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-2">
                    Code Example
                  </h4>
                  <CodeBlock code={question.codeExample} />
                </div>
              )}

              {/* Action buttons */}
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
                <Button
                  size="sm"
                  variant="outline"
                  className="h-8 text-xs"
                  onClick={() => setShowNoteInput(!showNoteInput)}
                >
                  <MessageSquareText className="h-3.5 w-3.5 mr-1" />
                  Note
                </Button>
                {question.isCustom && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-8 text-xs text-rose-600 border-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950"
                    onClick={deleteQuestion}
                  >
                    <Trash2 className="h-3.5 w-3.5 mr-1" />
                    Delete
                  </Button>
                )}
              </div>

              {/* Note input */}
              {showNoteInput && (
                <div className="space-y-2">
                  <Textarea
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                    placeholder="Apna note likho... jaise: 'Yaad rakhna — @Qualifier specific bean ke liye'"
                    rows={2}
                  />
                  <Button size="sm" onClick={addNote} className="text-xs">
                    <Plus className="h-3.5 w-3.5 mr-1" /> Save Note
                  </Button>
                </div>
              )}

              {/* Existing notes */}
              {question.notes.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    My Notes ({question.notes.length})
                  </h4>
                  {question.notes.map((n) => (
                    <div
                      key={n.id}
                      className="flex items-start justify-between gap-2 rounded-lg bg-muted/60 p-3 text-sm"
                    >
                      <p className="leading-relaxed">{n.content}</p>
                      <button
                        onClick={() => deleteNote(n.id)}
                        className="text-muted-foreground hover:text-rose-500 transition-colors"
                        aria-label="Delete note"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
