'use client'

import { useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Plus,
  Pencil,
  Trash2,
  BookOpen,
  Check,
  X,
  FileText,
  ListChecks,
  ChevronDown,
  FolderTree,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useToast } from '@/hooks/use-toast'
import { colorStyle, topicIcon, categoryStyle, TOPIC_COLOR_OPTIONS, TOPIC_ICON_OPTIONS } from './helpers'
import CheatSheetDialog from './CheatSheetDialog'
import type { Question, Topic } from './types'

type TopicForm = { name: string; description: string; color: string; icon: string; category: string }

const emptyForm: TopicForm = { name: '', description: '', color: 'emerald', icon: 'book', category: 'General' }

export default function TopicsManager({
  topics,
  questions,
  onTopicsChanged,
  onGoToQuestions,
  onGoToMcq,
  canManage = false,
}: {
  topics: Topic[]
  questions: Question[]
  onTopicsChanged: () => void
  onGoToQuestions: (topicId: number) => void
  onGoToMcq: (topicId: number) => void
  canManage?: boolean
}) {
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<Topic | null>(null)
  const [form, setForm] = useState<TopicForm>(emptyForm)
  const [saving, setSaving] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null)
  const [cheatTopicId, setCheatTopicId] = useState<number | null>(null)
  const [openCategory, setOpenCategory] = useState<string | null>(null)
  const { toast } = useToast()

  // group topics by category
  const categories = useMemo(() => {
    const map = new Map<string, Topic[]>()
    for (const t of topics) {
      const cat = t.category || 'General'
      if (!map.has(cat)) map.set(cat, [])
      map.get(cat)!.push(t)
    }
    return [...map.entries()].map(([name, list]) => ({
      name,
      topics: list,
      totalQuestions: list.reduce((n, t) => n + t.totalQuestions, 0),
      mcqCount: list.reduce((n, t) => n + (t.mcqCount ?? 0), 0),
      learned: list.reduce((n, t) => n + t.learned, 0),
      due: list.reduce((n, t) => n + t.due, 0),
    }))
  }, [topics])

  const existingCategories = useMemo(
    () => [...new Set(topics.map((t) => t.category || 'General'))],
    [topics]
  )

  const openCreate = () => {
    setEditing(null)
    setForm({ ...emptyForm, category: openCategory ?? 'General' })
    setDialogOpen(true)
  }

  const openEdit = (t: Topic) => {
    setEditing(t)
    setForm({
      name: t.name,
      description: t.description,
      color: t.color,
      icon: t.icon,
      category: t.category || 'General',
    })
    setDialogOpen(true)
  }

  const save = async () => {
    if (!form.name.trim()) {
      toast({ title: 'Topic name is required', variant: 'destructive' })
      return
    }
    setSaving(true)
    try {
      const res = await fetch(editing ? `/api/topics/${editing.id}` : '/api/topics', {
        method: editing ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (!res.ok) throw new Error()
      setDialogOpen(false)
      onTopicsChanged()
      toast({ title: editing ? 'Topic updated' : 'Topic created' })
    } catch {
      toast({ title: 'Failed to save topic', variant: 'destructive' })
    } finally {
      setSaving(false)
    }
  }

  const remove = async (id: number) => {
    try {
      const res = await fetch(`/api/topics/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error()
      onTopicsChanged()
      setConfirmDelete(null)
      toast({ title: 'Topic deleted' })
    } catch {
      toast({ title: 'Failed to delete topic', variant: 'destructive' })
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-bold text-lg flex items-center gap-2">
            <FolderTree className="h-5 w-5 text-emerald-600" />
            Preparation Tracks
          </h2>
          <p className="text-sm text-muted-foreground">
            Each track opens on its own — Backend, DSA, QA and SQL stay separate and clean.
          </p>
        </div>
        {canManage && (
          <Button onClick={openCreate} className="shrink-0">
            <Plus className="h-4 w-4 mr-1.5" /> New Topic
          </Button>
        )}
      </div>

      {topics.length === 0 ? (
        <div className="text-center py-16 rounded-xl border border-dashed">
          <p className="text-4xl mb-3">📚</p>
          <p className="font-medium mb-1">No topics yet</p>
          <p className="text-sm text-muted-foreground mb-4">
            Create your first topic — e.g. &quot;Java&quot;, &quot;SQL&quot; or &quot;Company
            X questions&quot;
          </p>
          <Button onClick={openCreate} variant="outline" className="text-emerald-600 border-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950">
            <Plus className="h-4 w-4 mr-1.5" /> Create Topic
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {/* category cards */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {categories.map((cat, i) => {
              const cs = categoryStyle(cat.name)
              const CatIcon = cs.icon
              const open = openCategory === cat.name
              const pct = cat.totalQuestions > 0 ? Math.round((cat.learned / cat.totalQuestions) * 100) : 0
              return (
                <motion.button
                  key={cat.name}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  onClick={() => setOpenCategory(open ? null : cat.name)}
                  className={`rounded-xl border-2 bg-card p-5 text-left transition-all hover:shadow-md ${
                    open ? `${cs.border} shadow-sm` : 'border-border hover:border-foreground/20'
                  }`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className={`inline-flex p-2.5 rounded-lg bg-gradient-to-br ${cs.gradient} text-white`}>
                      <CatIcon className="h-5 w-5" />
                    </div>
                    <ChevronDown
                      className={`h-5 w-5 text-muted-foreground transition-transform ${open ? 'rotate-180' : ''}`}
                    />
                  </div>
                  <h3 className="font-bold mb-1">{cat.name}</h3>
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    <Badge variant="secondary" className="text-xs">
                      {cat.topics.length} topics
                    </Badge>
                    <Badge variant="secondary" className="text-xs">
                      {cat.totalQuestions} Q
                    </Badge>
                    {cat.mcqCount > 0 && (
                      <Badge className={`text-xs ${cs.chip} border-0`}>{cat.mcqCount} MCQ</Badge>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[11px] text-muted-foreground">
                      <span>✓ {cat.learned} learned</span>
                      <span>{pct}%</span>
                    </div>
                    <Progress value={pct} className="h-1.5" />
                    {cat.due > 0 && (
                      <p className="text-[11px] text-amber-600 dark:text-amber-400 font-medium">
                        ↻ {cat.due} due for revision
                      </p>
                    )}
                  </div>
                </motion.button>
              )
            })}
          </div>

          {/* topics of the opened category */}
          <AnimatePresence initial={false}>
            {openCategory && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.25 }}
                className="overflow-hidden"
              >
                {(() => {
                  const cat = categories.find((c) => c.name === openCategory)!
                  const cs = categoryStyle(cat.name)
                  return (
                    <div className={`rounded-2xl border-2 ${cs.border} bg-card/50 p-4 sm:p-5 space-y-4`}>
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-bold text-sm sm:text-base flex items-center gap-2">
                          <span className={`h-4 w-1 rounded-full ${cs.bar}`} />
                          {cat.name} — all topics
                        </h3>
                        <Badge variant="secondary" className="text-xs shrink-0">
                          {cat.topics.length} topics · {cat.totalQuestions} Q
                        </Badge>
                      </div>
                      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {cat.topics.map((t, i) => {
                          const Icon = topicIcon(t.icon)
                          const tcs = colorStyle(t.color)
                          return (
                            <motion.div
                              key={t.id}
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: i * 0.03 }}
                              className={`rounded-xl border bg-card p-5 flex flex-col ${tcs.softBorder}`}
                            >
                              <div className="flex items-start justify-between mb-3">
                                <div className={`inline-flex p-2.5 rounded-lg bg-gradient-to-br ${tcs.gradient} text-white`}>
                                  <Icon className="h-5 w-5" />
                                </div>
                                <div className="flex gap-1">
                                  <button
                                    onClick={() => setCheatTopicId(t.id)}
                                    className="p-1.5 rounded-md text-muted-foreground hover:text-teal-600 hover:bg-muted transition-colors"
                                    aria-label={`Cheat sheet for ${t.name}`}
                                    title="Cheat sheet"
                                  >
                                    <FileText className="h-4 w-4" />
                                  </button>
                                  {canManage && (
                                  <button
                                    onClick={() => openEdit(t)}
                                    className="p-1.5 rounded-md text-muted-foreground hover:text-emerald-600 hover:bg-muted transition-colors"
                                    aria-label={`Edit ${t.name}`}
                                  >
                                    <Pencil className="h-4 w-4" />
                                  </button>
                                  )}
                                  {canManage && (confirmDelete === t.id ? (
                                    <span className="flex items-center gap-0.5">
                                      <button
                                        onClick={() => remove(t.id)}
                                        className="p-1.5 rounded-md text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950"
                                        aria-label="Confirm delete"
                                      >
                                        <Check className="h-4 w-4" />
                                      </button>
                                      <button
                                        onClick={() => setConfirmDelete(null)}
                                        className="p-1.5 rounded-md text-muted-foreground hover:bg-muted"
                                        aria-label="Cancel delete"
                                      >
                                        <X className="h-4 w-4" />
                                      </button>
                                    </span>
                                  ) : (
                                    <button
                                      onClick={() => setConfirmDelete(t.id)}
                                      className="p-1.5 rounded-md text-muted-foreground hover:text-rose-500 hover:bg-muted transition-colors"
                                      aria-label={`Delete ${t.name}`}
                                    >
                                      <Trash2 className="h-4 w-4" />
                                    </button>
                                  ))}
                                </div>
                              </div>

                              <h4 className="font-semibold mb-1 text-sm sm:text-base">{t.name}</h4>
                              {t.description && (
                                <p className="text-xs text-muted-foreground mb-3 line-clamp-2">{t.description}</p>
                              )}

                              <div className="flex flex-wrap gap-1.5 mb-4 mt-auto">
                                <Badge variant="secondary" className="text-xs">
                                  {t.totalQuestions} Q
                                </Badge>
                                {t.mcqCount > 0 && (
                                  <Badge className="text-xs bg-teal-100 text-teal-800 dark:bg-teal-900/60 dark:text-teal-300">
                                    {t.mcqCount} MCQ
                                  </Badge>
                                )}
                                {t.learned > 0 && (
                                  <Badge className="text-xs bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300">
                                    ✓ {t.learned} learned
                                  </Badge>
                                )}
                                {t.due > 0 && (
                                  <Badge className="text-xs bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-300">
                                    ↻ {t.due} due
                                  </Badge>
                                )}
                                {typeof t.timesRead === 'number' && t.timesRead > 0 && (
                                  <Badge className="text-xs bg-indigo-100 text-indigo-800 dark:bg-indigo-900/60 dark:text-indigo-300">
                                    📖 {t.timesRead}x Padha
                                  </Badge>
                                )}
                              </div>

                              <div className="space-y-2">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="w-full"
                                  onClick={() => onGoToQuestions(t.id)}
                                >
                                  <BookOpen className="h-3.5 w-3.5 mr-1.5" /> Questions
                                </Button>
                                {t.mcqCount > 0 && (
                                  <Button
                                    size="sm"
                                    className="w-full bg-gradient-to-r from-teal-500 to-cyan-600 hover:opacity-90 text-white"
                                    onClick={() => onGoToMcq(t.id)}
                                  >
                                    <ListChecks className="h-3.5 w-3.5 mr-1.5" /> Solve {t.mcqCount} MCQs
                                  </Button>
                                )}
                              </div>
                            </motion.div>
                          )
                        })}
                      </div>
                    </div>
                  )
                })()}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Cheat sheet dialog */}
      <CheatSheetDialog
        open={cheatTopicId !== null}
        onOpenChange={(v) => !v && setCheatTopicId(null)}
        topics={topics}
        questions={questions}
        initialTopicId={cheatTopicId ?? undefined}
      />

      {/* Create / Edit dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit Topic' : 'New Topic'}</DialogTitle>
            <DialogDescription>Pick a name, category, color and icon for your topic.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="topic-name">Topic name *</Label>
              <Input
                id="topic-name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Java, SQL, React, Aptitude"
              />
            </div>
            <div>
              <Label htmlFor="topic-desc">Description (optional)</Label>
              <Input
                id="topic-desc"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Short description"
              />
            </div>
            <div>
              <Label>Category</Label>
              <Select
                value={existingCategories.includes(form.category) ? form.category : '__custom'}
                onValueChange={(v) => setForm({ ...form, category: v === '__custom' ? '' : v })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Choose a category" />
                </SelectTrigger>
                <SelectContent>
                  {existingCategories.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                  <SelectItem value="General">General</SelectItem>
                  <SelectItem value="__custom">+ New category…</SelectItem>
                </SelectContent>
              </Select>
              {!existingCategories.includes(form.category) && (
                <Input
                  className="mt-2"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  placeholder="New category name"
                />
              )}
            </div>
            <div>
              <Label>Color</Label>
              <div className="flex flex-wrap gap-2">
                {TOPIC_COLOR_OPTIONS.map((c) => (
                  <button
                    key={c}
                    onClick={() => setForm({ ...form, color: c })}
                    className={`h-8 w-8 rounded-full ${colorStyle(c).dot} transition-transform ${
                      form.color === c ? 'ring-2 ring-offset-2 ring-foreground scale-110' : 'hover:scale-110'
                    }`}
                    aria-label={`Color ${c}`}
                  />
                ))}
              </div>
            </div>
            <div>
              <Label>Icon</Label>
              <div className="flex flex-wrap gap-1.5">
                {TOPIC_ICON_OPTIONS.map((key) => {
                  const I = topicIcon(key)
                  return (
                    <button
                      key={key}
                      onClick={() => setForm({ ...form, icon: key })}
                      className={`p-2 rounded-lg border transition-colors ${
                        form.icon === key
                          ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950 text-emerald-600'
                          : 'border-border hover:bg-muted'
                      }`}
                      aria-label={`Icon ${key}`}
                    >
                      <I className="h-4 w-4" />
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={save} disabled={saving}>
              {saving ? 'Saving...' : editing ? 'Save Changes' : 'Create Topic'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
