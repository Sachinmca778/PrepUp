'use client'

import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Search, Plus, Loader2, RefreshCw, ListFilter } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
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
import { Textarea } from '@/components/ui/textarea'
import { useToast } from '@/hooks/use-toast'
import QuestionCard from './QuestionCard'
import type { Question, Topic } from './types'

export default function QuestionBank({
  topics,
  questions,
  loading,
  initialTopic,
  onQuestionsChange,
  onProgressUpdate,
  onNoteAdded,
  onNoteDeleted,
  onQuestionDeleted,
  onRefresh,
}: {
  topics: Topic[]
  questions: Question[]
  loading: boolean
  initialTopic: string
  onQuestionsChange: (q: Question[]) => void
  onProgressUpdate: (questionId: number, status: string) => void
  onNoteAdded: (q: Question, note: any) => void
  onNoteDeleted: (q: Question, noteId: number) => void
  onQuestionDeleted: (questionId: number) => void
  onRefresh: () => void
}) {
  const [topic, setTopic] = useState(initialTopic)
  const [difficulty, setDifficulty] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    question: '',
    answer: '',
    hinglish: '',
    codeExample: '',
    difficulty: 'EASY',
    topicId: '',
  })
  const { toast } = useToast()

  useEffect(() => {
    setTopic(initialTopic)
  }, [initialTopic])

  const filtered = useMemo(() => {
    let list = questions
    if (topic !== 'all') list = list.filter((q) => q.topic.slug === topic)
    if (difficulty !== 'all') list = list.filter((q) => q.difficulty === difficulty)
    if (statusFilter !== 'all') list = list.filter((q) => q.progress?.status === statusFilter)
    if (search.trim()) {
      const s = search.toLowerCase()
      list = list.filter(
        (q) =>
          q.question.toLowerCase().includes(s) ||
          q.answer.toLowerCase().includes(s) ||
          (q.hinglish?.toLowerCase().includes(s) ?? false)
      )
    }
    return list
  }, [questions, topic, difficulty, statusFilter, search])

  const addQuestion = async () => {
    if (!form.question.trim() || !form.answer.trim() || !form.topicId) {
      toast({
        title: 'Missing fields',
        description: 'Question, answer aur topic zaroori hai',
        variant: 'destructive',
      })
      return
    }
    setSaving(true)
    try {
      const res = await fetch('/api/questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (!res.ok) throw new Error()
      const created: Question = await res.json()
      onQuestionsChange([created, ...questions])
      setDialogOpen(false)
      setForm({ question: '', answer: '', hinglish: '', codeExample: '', difficulty: 'EASY', topicId: '' })
      toast({ title: 'Question added! 🎉', description: 'Aapka custom question save ho gaya' })
      onRefresh()
    } catch {
      toast({ title: 'Error', description: 'Question save nahi hua', variant: 'destructive' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Filters */}
      <div className="rounded-xl border bg-card p-3 sm:p-4 space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search questions... (jaise: JWT, transaction, N+1)"
              className="pl-9"
            />
          </div>
          <Button onClick={() => setDialogOpen(true)} className="shrink-0">
            <Plus className="h-4 w-4 mr-1.5" /> Add Question
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <ListFilter className="h-4 w-4 text-muted-foreground" />
          <Select value={topic} onValueChange={setTopic}>
            <SelectTrigger className="w-[170px] sm:w-[200px] h-9 text-sm">
              <SelectValue placeholder="Topic" />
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

          <Select value={difficulty} onValueChange={setDifficulty}>
            <SelectTrigger className="w-[130px] h-9 text-sm">
              <SelectValue placeholder="Difficulty" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Levels</SelectItem>
              <SelectItem value="EASY">Easy</SelectItem>
              <SelectItem value="MEDIUM">Medium</SelectItem>
              <SelectItem value="HARD">Hard</SelectItem>
            </SelectContent>
          </Select>

          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[140px] h-9 text-sm">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="LEARNED">✓ Learned</SelectItem>
              <SelectItem value="REVISE">↻ Revise</SelectItem>
              <SelectItem value="BOOKMARK">★ Bookmarked</SelectItem>
              <SelectItem value="none">○ Untouched</SelectItem>
            </SelectContent>
          </Select>

          <Button variant="ghost" size="sm" className="h-9 ml-auto" onClick={onRefresh}>
            <RefreshCw className="h-4 w-4 mr-1.5" /> Refresh
          </Button>
        </div>
      </div>

      {/* Count */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          <span className="font-semibold text-foreground">{filtered.length}</span> questions mile
        </p>
        {(search || topic !== 'all' || difficulty !== 'all' || statusFilter !== 'all') && (
          <button
            onClick={() => {
              setSearch('')
              setTopic('all')
              setDifficulty('all')
              setStatusFilter('all')
            }}
            className="text-xs text-emerald-600 dark:text-emerald-400 hover:underline"
          >
            Filters clear karo
          </button>
        )}
      </div>

      {/* Question list */}
      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-24 rounded-xl bg-muted animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 rounded-xl border border-dashed">
          <p className="text-4xl mb-3">🔍</p>
          <p className="font-medium mb-1">Kuch nahi mila</p>
          <p className="text-sm text-muted-foreground">
            Search badal ke try karo, ya apna khud ka question add karo
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((q) => (
            <QuestionCard
              key={q.id}
              question={q}
              onProgressUpdate={onProgressUpdate}
              onNoteAdded={onNoteAdded}
              onNoteDeleted={onNoteDeleted}
              onQuestionDeleted={onQuestionDeleted}
            />
          ))}
        </div>
      )}

      {/* Add question dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Apna Question Add Karo</DialogTitle>
            <DialogDescription>
              Interview mein jo poocha gaya tha, wo question yahan save karo aur sabke saath
              practice karo.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="q-question">Question *</Label>
              <Input
                id="q-question"
                value={form.question}
                onChange={(e) => setForm({ ...form, question: e.target.value })}
                placeholder="jaise: What is @SpringBootTest?"
              />
            </div>
            <div>
              <Label htmlFor="q-answer">Answer *</Label>
              <Textarea
                id="q-answer"
                value={form.answer}
                onChange={(e) => setForm({ ...form, answer: e.target.value })}
                placeholder="Interview-ready answer likho..."
                rows={4}
              />
            </div>
            <div>
              <Label htmlFor="q-hinglish">Hinglish Explanation (optional)</Label>
              <Textarea
                id="q-hinglish"
                value={form.hinglish}
                onChange={(e) => setForm({ ...form, hinglish: e.target.value })}
                placeholder="Simple Hinglish mein samjhao..."
                rows={2}
              />
            </div>
            <div>
              <Label htmlFor="q-code">Code Example (optional)</Label>
              <Textarea
                id="q-code"
                value={form.codeExample}
                onChange={(e) => setForm({ ...form, codeExample: e.target.value })}
                placeholder="Java code paste karo..."
                rows={3}
                className="font-mono text-xs"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Topic *</Label>
                <Select
                  value={form.topicId}
                  onValueChange={(v) => setForm({ ...form, topicId: v })}
                >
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
                  onValueChange={(v) => setForm({ ...form, difficulty: v })}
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
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={addQuestion} disabled={saving}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin mr-1.5" /> : <Plus className="h-4 w-4 mr-1.5" />}
              Save Question
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
