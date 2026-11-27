'use client'

import { useMemo, useState } from 'react'
import { Trash2, StickyNote, ExternalLink, Loader2, Search, Highlighter } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { useToast } from '@/hooks/use-toast'
import { colorStyle } from './helpers'
import { HL_COLORS } from './highlights'
import type { Note, HighlightNote } from './types'

export default function NotesPanel({
  notes,
  highlights,
  loading,
  onNoteDeleted,
  onHighlightDeleted,
  onGoToQuestions,
  onGoToQuestion,
}: {
  notes: Note[]
  highlights: HighlightNote[]
  loading: boolean
  onNoteDeleted: (noteId: number) => void
  onHighlightDeleted: (id: number) => void
  onGoToQuestions: () => void
  onGoToQuestion: (questionId: number, questionText: string) => void
}) {
  const { toast } = useToast()
  const [query, setQuery] = useState('')
  const [view, setView] = useState<'notes' | 'highlights'>('notes')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return notes
    return notes.filter(
      (n) =>
        n.content.toLowerCase().includes(q) ||
        n.question.question.toLowerCase().includes(q) ||
        n.question.topic.name.toLowerCase().includes(q)
    )
  }, [notes, query])

  const filteredHl = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return highlights
    return highlights.filter(
      (h) =>
        h.text.toLowerCase().includes(q) ||
        h.question.question.toLowerCase().includes(q) ||
        h.question.topic.name.toLowerCase().includes(q)
    )
  }, [highlights, query])

  if (loading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-20 rounded-xl bg-muted animate-pulse" />
        ))}
      </div>
    )
  }

  const total = view === 'notes' ? notes.length : highlights.length

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex rounded-lg border bg-muted/60 p-0.5 text-sm">
          <button
            className={`rounded-md px-3 py-1.5 font-medium transition-colors flex items-center gap-1.5 ${
              view === 'notes' ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'
            }`}
            onClick={() => setView('notes')}
          >
            <StickyNote className="h-3.5 w-3.5" />
            Notes {notes.length > 0 && <span className="text-xs opacity-70">({notes.length})</span>}
          </button>
          <button
            className={`rounded-md px-3 py-1.5 font-medium transition-colors flex items-center gap-1.5 ${
              view === 'highlights' ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'
            }`}
            onClick={() => setView('highlights')}
          >
            <Highlighter className="h-3.5 w-3.5 text-amber-500" />
            Highlights {highlights.length > 0 && <span className="text-xs opacity-70">({highlights.length})</span>}
          </button>
        </div>
        {total > 0 && (
          <div className="relative flex-1 max-w-sm min-w-[180px]">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={view === 'notes' ? 'Search notes...' : 'Search highlights...'}
              className="h-9 pl-8 text-sm"
            />
          </div>
        )}
      </div>

      {view === 'notes' ? (
        <>
          {notes.length === 0 ? (
            <div className="text-center py-16 rounded-xl border border-dashed">
              <StickyNote className="h-10 w-10 text-muted-foreground/40 mx-auto mb-3" />
              <p className="font-medium mb-1">No notes yet</p>
              <p className="text-sm text-muted-foreground mb-4">
                Open any question, click &quot;Note&quot; and write your own memory trick.
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={onGoToQuestions}
                className="text-emerald-600 border-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950"
              >
                <ExternalLink className="h-4 w-4 mr-1.5" /> Go to Questions
              </Button>
            </div>
          ) : (
            <>
              {filtered.length === 0 && query.trim() && (
                <p className="text-sm text-muted-foreground text-center py-8">
                  No notes match &quot;{query.trim()}&quot;
                </p>
              )}
              {filtered.map((n) => (
                <div key={n.id} className="rounded-xl border bg-card p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 mb-2 flex-wrap">
                        <Badge
                          variant="outline"
                          className={`text-xs border-0 ${colorStyle(n.question.topic.color).chip}`}
                        >
                          {n.question.topic.name}
                        </Badge>
                        <span className="text-xs text-muted-foreground truncate" title={n.question.question}>
                          {n.question.question.slice(0, 70)}
                          {n.question.question.length > 70 ? '...' : ''}
                        </span>
                      </div>
                      <p className="text-sm leading-relaxed whitespace-pre-wrap">{n.content}</p>
                      <p className="text-xs text-muted-foreground mt-2">
                        {new Date(n.createdAt).toLocaleString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                    <DeleteButton
                      noteId={n.id}
                      onDone={() => {
                        onNoteDeleted(n.id)
                        toast({ title: 'Note deleted' })
                      }}
                    />
                  </div>
                </div>
              ))}
            </>
          )}
        </>
      ) : (
        <>
          {highlights.length === 0 ? (
            <div className="text-center py-16 rounded-xl border border-dashed">
              <Highlighter className="h-10 w-10 text-amber-400/50 mx-auto mb-3" />
              <p className="font-medium mb-1">No highlights yet</p>
              <p className="text-sm text-muted-foreground mb-4">
                While reading an answer, select any text and pick a color — all your highlights
                collect here for quick revision.
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={onGoToQuestions}
                className="text-amber-600 border-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950"
              >
                <ExternalLink className="h-4 w-4 mr-1.5" /> Start reading
              </Button>
            </div>
          ) : (
            <>
              {filteredHl.length === 0 && query.trim() && (
                <p className="text-sm text-muted-foreground text-center py-8">
                  No highlights match &quot;{query.trim()}&quot;
                </p>
              )}
              {filteredHl.map((h) => (
                <div key={h.id} className="rounded-xl border bg-card p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 mb-2 flex-wrap">
                        <Badge
                          variant="outline"
                          className={`text-xs border-0 ${colorStyle(h.question.topic.color).chip}`}
                        >
                          {h.question.topic.name}
                        </Badge>
                        <button
                          className="text-xs text-muted-foreground truncate hover:text-emerald-600 transition-colors text-left"
                          title={h.question.question}
                          onClick={() => onGoToQuestion(h.questionId, h.question.question)}
                        >
                          {h.question.question.slice(0, 70)}
                          {h.question.question.length > 70 ? '...' : ''}
                        </button>
                      </div>
                      <p
                        className={`text-sm leading-relaxed rounded-[2px] px-1 -mx-1 ${
                          HL_COLORS[h.color]?.mark ?? HL_COLORS.yellow.mark
                        }`}
                      >
                        {h.text}
                      </p>
                      <p className="text-xs text-muted-foreground mt-2 flex items-center gap-2">
                        {new Date(h.createdAt).toLocaleString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                        <button
                          className="underline underline-offset-2 hover:text-emerald-600 transition-colors"
                          onClick={() => onGoToQuestion(h.questionId, h.question.question)}
                        >
                          View question
                        </button>
                      </p>
                    </div>
                    <HighlightDeleteButton
                      id={h.id}
                      onDone={() => {
                        onHighlightDeleted(h.id)
                        toast({ title: 'Highlight removed' })
                      }}
                    />
                  </div>
                </div>
              ))}
            </>
          )}
        </>
      )}
    </div>
  )
}

function DeleteButton({ noteId, onDone }: { noteId: number; onDone: () => void }) {
  const [deleting, setDeleting] = useState(false)
  return (
    <button
      onClick={async () => {
        setDeleting(true)
        try {
          const res = await fetch(`/api/notes?id=${noteId}`, { method: 'DELETE' })
          if (!res.ok) throw new Error()
          onDone()
        } catch {
          setDeleting(false)
        }
      }}
      className="text-muted-foreground hover:text-rose-500 transition-colors p-1 shrink-0"
      aria-label="Delete note"
      disabled={deleting}
    >
      {deleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
    </button>
  )
}

function HighlightDeleteButton({ id, onDone }: { id: number; onDone: () => void }) {
  const [deleting, setDeleting] = useState(false)
  return (
    <button
      onClick={async () => {
        setDeleting(true)
        try {
          const res = await fetch(`/api/highlights?id=${id}`, { method: 'DELETE' })
          if (!res.ok) throw new Error()
          onDone()
        } catch {
          setDeleting(false)
        }
      }}
      className="text-muted-foreground hover:text-rose-500 transition-colors p-1 shrink-0"
      aria-label="Delete highlight"
      disabled={deleting}
    >
      {deleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
    </button>
  )
}
