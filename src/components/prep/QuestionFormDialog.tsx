'use client'

import { useState } from 'react'
import { Loader2, Lightbulb, Tags, Hand } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { useToast } from '@/hooks/use-toast'
import type { Question, Topic } from './types'

export default function QuestionFormDialog({
  topics,
  initial,
  onSaved,
  onClose,
  defaultTopicId,
}: {
  topics: Topic[]
  initial?: Question | null
  onSaved: (q: Question, isNew: boolean) => void
  onClose: () => void
  defaultTopicId?: string
}) {
  const [form, setForm] = useState({
    topicId: initial ? String(initial.topic.id) : defaultTopicId || '',
    question: initial?.question ?? '',
    answer: initial?.answer ?? '',
    explanation: initial?.explanation ?? '',
    memoryHook: initial?.memoryHook ?? '',
    hint: initial?.hint ?? '',
    tags: initial?.tags ?? '',
    codeExample: initial?.codeExample ?? '',
    difficulty: initial?.difficulty ?? 'MEDIUM',
  })
  const [saving, setSaving] = useState(false)
  const { toast } = useToast()

  const save = async () => {
    if (!form.topicId || !form.question.trim() || !form.answer.trim()) {
      toast({
        title: 'Missing fields',
        description: 'Topic, question and answer are required',
        variant: 'destructive',
      })
      return
    }
    setSaving(true)
    try {
      const res = await fetch(initial ? `/api/questions/${initial.id}` : '/api/questions', {
        method: initial ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (!res.ok) throw new Error()
      const saved: Question = await res.json()
      onSaved(saved, !initial)
      toast({ title: initial ? 'Question updated' : 'Question added' })
    } catch {
      toast({ title: 'Failed to save', variant: 'destructive' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{initial ? 'Edit Question' : 'Add Question'}</DialogTitle>
          <DialogDescription>
            {initial ? 'Update your question.' : 'Add your own question & answer.'}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Topic *</Label>
              <Select value={form.topicId} onValueChange={(v) => setForm({ ...form, topicId: v })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select topic" />
                </SelectTrigger>
                <SelectContent>
                  {topics.map((t) => (
                    <SelectItem key={t.id} value={String(t.id)}>
                      {t.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Difficulty</Label>
              <Select
                value={form.difficulty}
                onValueChange={(v) => setForm({ ...form, difficulty: v as Question['difficulty'] })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="EASY">Easy</SelectItem>
                  <SelectItem value="MEDIUM">Medium</SelectItem>
                  <SelectItem value="HARD">Hard</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div>
            <Label htmlFor="q-question">Question *</Label>
            <Textarea
              id="q-question"
              value={form.question}
              onChange={(e) => setForm({ ...form, question: e.target.value })}
              placeholder="e.g. What is dependency injection?"
              rows={2}
            />
          </div>
          <div>
            <Label htmlFor="q-answer">Answer *</Label>
            <Textarea
              id="q-answer"
              value={form.answer}
              onChange={(e) => setForm({ ...form, answer: e.target.value })}
              placeholder="Write the answer you want to remember..."
              rows={4}
            />
          </div>
          <div>
            <Label htmlFor="q-exp">Simple explanation (optional)</Label>
            <Textarea
              id="q-exp"
              value={form.explanation}
              onChange={(e) => setForm({ ...form, explanation: e.target.value })}
              placeholder="Explain it in your own words / own language..."
              rows={2}
            />
          </div>
          <div>
            <Label htmlFor="q-hint" className="flex items-center gap-1.5">
              <Hand className="h-3.5 w-3.5 text-violet-500" />
              Gentle nudge / hint (optional)
            </Label>
            <Input
              id="q-hint"
              value={form.hint}
              onChange={(e) => setForm({ ...form, hint: e.target.value })}
              placeholder="A nudge that points towards the answer without giving it away..."
              className="border-violet-200 dark:border-violet-900 focus-visible:ring-violet-400"
            />
            <p className="text-[11px] text-muted-foreground mt-1">
              First-level hint during study — think of it as a friend whispering a clue.
            </p>
          </div>
          <div>
            <Label htmlFor="q-hook" className="flex items-center gap-1.5">
              <Lightbulb className="h-3.5 w-3.5 text-sky-500" />
              Memory hook (optional)
            </Label>
            <Input
              id="q-hook"
              value={form.memoryHook}
              onChange={(e) => setForm({ ...form, memoryHook: e.target.value })}
              placeholder="A mnemonic or trick — e.g. 'JDK = kit, JRE = run, JVM = engine'"
              className="border-sky-200 dark:border-sky-900 focus-visible:ring-sky-400"
            />
            <p className="text-[11px] text-muted-foreground mt-1">
              Shows as a hint before the answer during Smart Study — the secret of fast learners.
            </p>
          </div>
          <div>
            <Label htmlFor="q-tags" className="flex items-center gap-1.5">
              <Tags className="h-3.5 w-3.5 text-teal-500" />
              Tags (optional)
            </Label>
            <Input
              id="q-tags"
              value={form.tags}
              onChange={(e) => setForm({ ...form, tags: e.target.value })}
              placeholder="core-java, oops, frequently-asked"
            />
            <p className="text-[11px] text-muted-foreground mt-1">
              Comma-separated labels — filter your bank by theme in one click.
            </p>
          </div>
          <div>
            <Label htmlFor="q-code">Code example (optional)</Label>
            <Textarea
              id="q-code"
              value={form.codeExample}
              onChange={(e) => setForm({ ...form, codeExample: e.target.value })}
              placeholder="Paste code here..."
              rows={3}
              className="font-mono text-xs"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={save} disabled={saving}>
            {saving && <Loader2 className="h-4 w-4 animate-spin mr-1.5" />}
            {initial ? 'Save Changes' : 'Add Question'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
