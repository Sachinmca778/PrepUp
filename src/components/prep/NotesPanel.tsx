'use client'

import { useState } from 'react'
import { Trash2, StickyNote, ExternalLink, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/hooks/use-toast'
import { colorStyle } from './helpers'
import type { Note } from './types'

export default function NotesPanel({
  notes,
  loading,
  onNoteDeleted,
  onGoToQuestions,
}: {
  notes: Note[]
  loading: boolean
  onNoteDeleted: (noteId: number) => void
  onGoToQuestions: () => void
}) {
  const { toast } = useToast()

  if (loading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-20 rounded-xl bg-muted animate-pulse" />
        ))}
      </div>
    )
  }

  if (notes.length === 0) {
    return (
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
    )
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">
        <span className="font-semibold text-foreground">{notes.length}</span> notes
      </p>
      {notes.map((n) => (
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
