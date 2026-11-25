'use client'

import { useMemo, useState } from 'react'
import { Printer, FileText, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { Question, Topic } from './types'

export default function CheatSheetDialog({
  open,
  onOpenChange,
  topics,
  questions,
  initialTopicId,
}: {
  open: boolean
  onOpenChange: (v: boolean) => void
  topics: Topic[]
  questions: Question[]
  initialTopicId?: number
}) {
  const [topicId, setTopicId] = useState<string>(
    initialTopicId !== undefined ? String(initialTopicId) : topics.length > 0 ? String(topics[0].id) : 'all'
  )

  const list = useMemo(() => {
    if (topicId === 'all') return questions
    return questions.filter((q) => String(q.topic.id) === topicId)
  }, [questions, topicId])

  const topicName = topicId === 'all' ? 'All Topics' : topics.find((t) => String(t.id) === topicId)?.name ?? ''

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-emerald-600" />
            Cheat Sheet — last-minute revision
          </DialogTitle>
          <DialogDescription>
            Every Q&amp;A on one page. Skim it before the interview, or print it out.
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-center gap-2">
          <Select value={topicId} onValueChange={setTopicId}>
            <SelectTrigger className="flex-1">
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
          <Button
            variant="outline"
            onClick={() => window.print()}
            disabled={list.length === 0}
            className="shrink-0"
          >
            <Printer className="h-4 w-4 mr-1.5" /> Print
          </Button>
        </div>

        <div className="cheat-print-area rounded-xl border bg-card p-4 sm:p-5">
          {list.length === 0 ? (
            <div className="text-center py-8">
              <Loader2 className="h-5 w-5 text-muted-foreground animate-spin mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">No questions for this topic yet</p>
            </div>
          ) : (
            <>
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">
                {topicName} · {list.length} Q&A · PrepUp
              </p>
              <div className="space-y-2.5">
                {list.map((q, i) => (
                  <div key={q.id} className="border-b border-dashed border-border pb-2.5 last:border-0">
                    <p className="text-xs sm:text-sm font-bold leading-snug">
                      {i + 1}. {q.question}
                    </p>
                    <p className="text-[11px] sm:text-xs text-muted-foreground leading-snug mt-0.5 whitespace-pre-wrap line-clamp-4">
                      {q.answer}
                    </p>
                    {q.memoryHook && (
                      <p className="text-[11px] sm:text-xs text-sky-700 dark:text-sky-300 leading-snug mt-0.5">
                        🧠 {q.memoryHook}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
