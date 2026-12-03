'use client'

import { useMemo, useState, useRef, useEffect } from 'react'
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
  FolderTree,
  ArrowLeft,
  ArrowRight,
  Search,
  Filter,
  Archive,
  ArchiveRestore,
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
  myTopicIds = null,
  totalAllTopicsCount,
  onOpenMyTopics,
  archivedTopics = [],
  onToggleArchiveTopic,
}: {
  topics: Topic[]
  questions: Question[]
  onTopicsChanged: () => void
  onGoToQuestions: (topicId: number) => void
  onGoToMcq: (topicId: number) => void
  canManage?: boolean
  myTopicIds?: number[] | null
  totalAllTopicsCount?: number
  onOpenMyTopics?: () => void
  archivedTopics?: Topic[]
  onToggleArchiveTopic?: (topicId: number) => void
}) {
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<Topic | null>(null)
  const [form, setForm] = useState<TopicForm>(emptyForm)
  const [saving, setSaving] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null)
  const [cheatTopicId, setCheatTopicId] = useState<number | null>(null)
  const [showArchived, setShowArchived] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null
    const params = new URLSearchParams(window.location.search)
    const track = params.get('track')
    if (track) return track
    return localStorage.getItem('prepup_selected_track')
  })
  const [globalSearch, setGlobalSearch] = useState('')
  const [trackSearch, setTrackSearch] = useState('')
  const containerRef = useRef<HTMLDivElement>(null)
  const { toast } = useToast()

  // Sync selected track with URL param & localStorage so refresh preserves track view
  useEffect(() => {
    if (typeof window === 'undefined') return
    const url = new URL(window.location.href)
    if (selectedCategory) {
      localStorage.setItem('prepup_selected_track', selectedCategory)
      if (url.searchParams.get('track') !== selectedCategory) {
        url.searchParams.set('track', selectedCategory)
        window.history.replaceState(null, '', url.toString())
      }
    } else {
      localStorage.removeItem('prepup_selected_track')
      if (url.searchParams.has('track')) {
        url.searchParams.delete('track')
        window.history.replaceState(null, '', url.toString())
      }
    }
  }, [selectedCategory])

  // Group topics by category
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

  const activeCategory = useMemo(() => {
    if (!selectedCategory) return null
    return categories.find((c) => c.name === selectedCategory) ?? null
  }, [categories, selectedCategory])

  const selectCategory = (catName: string | null) => {
    setSelectedCategory(catName)
    setTrackSearch('')
    if (containerRef.current) {
      containerRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  // Global search filtering across all topics
  const matchingTopics = useMemo(() => {
    const q = globalSearch.trim().toLowerCase()
    if (!q) return []
    return topics.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        (t.description && t.description.toLowerCase().includes(q)) ||
        (t.category && t.category.toLowerCase().includes(q))
    )
  }, [globalSearch, topics])

  // In-track search filtering
  const activeTrackTopics = useMemo(() => {
    if (!activeCategory) return []
    const q = trackSearch.trim().toLowerCase()
    if (!q) return activeCategory.topics
    return activeCategory.topics.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        (t.description && t.description.toLowerCase().includes(q))
    )
  }, [activeCategory, trackSearch])

  const openCreate = () => {
    setEditing(null)
    setForm({ ...emptyForm, category: selectedCategory ?? 'General' })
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

  const renderTopicCard = (t: Topic, i = 0, isArchivedCard = false) => {
    const Icon = topicIcon(t.icon)
    const tcs = colorStyle(t.color)
    return (
      <motion.div
        key={t.id}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: i * 0.02 }}
        className={`rounded-xl border bg-card p-5 flex flex-col ${tcs.softBorder} shadow-sm hover:shadow-md transition-shadow`}
      >
        <div className="flex items-start justify-between mb-3">
          <div className={`inline-flex p-2.5 rounded-lg bg-gradient-to-br ${tcs.gradient} text-white shadow-sm`}>
            <Icon className="h-5 w-5" />
          </div>
          <div className="flex gap-1 items-center">
            {onToggleArchiveTopic && (
              <button
                onClick={() => onToggleArchiveTopic(t.id)}
                className={`p-1.5 rounded-md transition-colors ${
                  isArchivedCard
                    ? 'text-amber-600 bg-amber-50 dark:bg-amber-950/50 hover:bg-amber-100 dark:hover:bg-amber-900/50'
                    : 'text-muted-foreground hover:text-amber-600 hover:bg-muted'
                }`}
                aria-label={isArchivedCard ? `Unarchive ${t.name}` : `Archive ${t.name}`}
                title={isArchivedCard ? 'Unarchive topic (restore to active)' : 'Archive topic (hide for later)'}
              >
                {isArchivedCard ? <ArchiveRestore className="h-4 w-4" /> : <Archive className="h-4 w-4" />}
              </button>
            )}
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

        <div className="mb-2">
          {t.category && selectedCategory === null && (
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground block mb-0.5">
              {t.category}
            </span>
          )}
          <h4 className="font-semibold text-sm sm:text-base leading-snug">{t.name}</h4>
        </div>

        {t.description && (
          <p className="text-xs text-muted-foreground mb-3 line-clamp-2">{t.description}</p>
        )}

        <div className="flex flex-wrap gap-1.5 mb-4 mt-auto pt-2">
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
            className="w-full font-medium"
            onClick={() => onGoToQuestions(t.id)}
          >
            <BookOpen className="h-3.5 w-3.5 mr-1.5" /> Questions
          </Button>
          {t.mcqCount > 0 && (
            <Button
              size="sm"
              className="w-full bg-gradient-to-r from-teal-500 to-cyan-600 hover:opacity-90 text-white font-medium"
              onClick={() => onGoToMcq(t.id)}
            >
              <ListChecks className="h-3.5 w-3.5 mr-1.5" /> Solve {t.mcqCount} MCQs
            </Button>
          )}
        </div>
      </motion.div>
    )
  }

  return (
    <div ref={containerRef} className="space-y-6">
      {/* ===================== VIEW 1: ALL TRACKS OVERVIEW ===================== */}
      {selectedCategory === null ? (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-bold text-xl flex items-center gap-2">
                <FolderTree className="h-5 w-5 text-emerald-600" />
                Preparation Tracks
              </h2>
              <p className="text-sm text-muted-foreground">
                {myTopicIds && totalAllTopicsCount
                  ? `Showing your ${topics.length} selected topics out of ${totalAllTopicsCount}. Kabhi bhi aur topics add karein!`
                  : 'Choose a track to dive into topics, practice interview questions & solve MCQs.'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {onToggleArchiveTopic && (
                <Button
                  variant={showArchived ? 'default' : 'outline'}
                  onClick={() => setShowArchived((v) => !v)}
                  className={
                    showArchived
                      ? 'bg-amber-600 hover:bg-amber-500 text-white'
                      : archivedTopics.length > 0
                        ? 'border-amber-300 text-amber-700 dark:text-amber-300'
                        : ''
                  }
                >
                  <Archive className="h-4 w-4 mr-1.5" />
                  Archived ({archivedTopics.length})
                </Button>
              )}
              {onOpenMyTopics && (
                <Button
                  variant={myTopicIds ? 'outline' : 'default'}
                  onClick={onOpenMyTopics}
                  className={
                    myTopicIds
                      ? 'border-emerald-300 text-emerald-700 dark:text-emerald-300'
                      : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                  }
                >
                  <Filter className="h-4 w-4 mr-1.5" />
                  {myTopicIds ? 'Add / Edit My Topics' : 'Select My Topics'}
                </Button>
              )}
              {canManage && (
                <Button onClick={openCreate} className="shrink-0 bg-emerald-600 hover:bg-emerald-500 text-white">
                  <Plus className="h-4 w-4 mr-1.5" /> New Topic
                </Button>
              )}
            </div>
          </div>

          {/* Global Search across all topics */}
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              placeholder="Search any topic (e.g. React, Docker, Binary Search, SQL, Kafka)..."
              className="pl-10 pr-9 h-11 bg-card rounded-xl text-sm"
            />
            {globalSearch && (
              <button
                onClick={() => setGlobalSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {showArchived ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-muted-foreground">
                  Archived Topics ({archivedTopics.length}) — click <span className="font-semibold text-amber-600">Unarchive</span> icon to restore.
                </p>
                <button
                  onClick={() => setShowArchived(false)}
                  className="text-xs text-emerald-600 hover:underline font-medium"
                >
                  Back to Active Tracks
                </button>
              </div>
              {archivedTopics.length === 0 ? (
                <div className="text-center py-14 rounded-xl border border-dashed text-muted-foreground text-sm">
                  Koi archived topic nahi hai. Kisi bhi topic card par Archive icon dabakar usse baad me padhne ke liye yahan move kar sakte hain.
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {archivedTopics.map((t, idx) => renderTopicCard(t, idx, true))}
                </div>
              )}
            </div>
          ) : topics.length === 0 ? (
            <div className="text-center py-16 rounded-xl border border-dashed">
              <p className="text-4xl mb-3">📚</p>
              <p className="font-medium mb-1">No topics yet</p>
              <p className="text-sm text-muted-foreground mb-4">
                Create your first topic — e.g. &quot;Java&quot;, &quot;SQL&quot; or &quot;Company X questions&quot;
              </p>
              <Button onClick={openCreate} variant="outline" className="text-emerald-600 border-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950">
                <Plus className="h-4 w-4 mr-1.5" /> Create Topic
              </Button>
            </div>
          ) : globalSearch.trim() ? (
            /* Search Results Grid */
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-xs text-muted-foreground font-medium">
                  Found <span className="font-bold text-foreground">{matchingTopics.length}</span> topic{matchingTopics.length === 1 ? '' : 's'} matching &quot;{globalSearch}&quot;
                </p>
                <button
                  onClick={() => setGlobalSearch('')}
                  className="text-xs text-emerald-600 hover:underline"
                >
                  Clear search
                </button>
              </div>
              {matchingTopics.length === 0 ? (
                <div className="text-center py-12 rounded-xl border border-dashed text-muted-foreground text-sm">
                  No topics matched &quot;{globalSearch}&quot;. Try another search keyword.
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {matchingTopics.map((t, idx) => renderTopicCard(t, idx))}
                </div>
              )}
            </div>
          ) : (
            /* Category Track Cards Grid */
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {categories.map((cat, i) => {
                const cs = categoryStyle(cat.name)
                const CatIcon = cs.icon
                const pct = cat.totalQuestions > 0 ? Math.round((cat.learned / cat.totalQuestions) * 100) : 0
                return (
                  <motion.div
                    key={cat.name}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.03 }}
                    onClick={() => selectCategory(cat.name)}
                    className="group relative rounded-2xl border-2 border-border bg-card p-5 text-left transition-all duration-200 hover:border-emerald-500/60 hover:shadow-lg hover:-translate-y-0.5 cursor-pointer flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start justify-between mb-3">
                        <div className={`inline-flex p-3 rounded-xl bg-gradient-to-br ${cs.gradient} text-white shadow-sm`}>
                          <CatIcon className="h-5 w-5" />
                        </div>
                        <Badge variant="outline" className="text-xs font-semibold px-2 py-0.5">
                          {cat.topics.length} topics
                        </Badge>
                      </div>

                      <h3 className="font-bold text-base mb-1 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                        {cat.name}
                      </h3>

                      <div className="flex flex-wrap gap-1.5 mb-4">
                        <Badge variant="secondary" className="text-xs">
                          {cat.totalQuestions} Q
                        </Badge>
                        {cat.mcqCount > 0 && (
                          <Badge className={`text-xs ${cs.chip} border-0`}>{cat.mcqCount} MCQ</Badge>
                        )}
                        {cat.learned > 0 && (
                          <Badge className="text-xs bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300">
                            ✓ {cat.learned} learned
                          </Badge>
                        )}
                      </div>
                    </div>

                    <div className="space-y-3 pt-3 border-t border-border/60">
                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px] text-muted-foreground">
                          <span>Progress</span>
                          <span className="font-medium text-foreground">{pct}%</span>
                        </div>
                        <Progress value={pct} className="h-1.5" />
                        {cat.due > 0 && (
                          <p className="text-[11px] text-amber-600 dark:text-amber-400 font-medium">
                            ↻ {cat.due} due for revision
                          </p>
                        )}
                      </div>

                      <div className="flex items-center justify-between text-xs font-semibold text-emerald-600 dark:text-emerald-400 group-hover:translate-x-1 transition-transform pt-1">
                        <span>Explore {cat.topics.length} Topics</span>
                        <ArrowRight className="h-4 w-4" />
                      </div>
                    </div>
                  </motion.div>
                )
              })}
            </div>
          )}
        </div>
      ) : (
        /* ===================== VIEW 2: FOCUSED TRACK VIEW ===================== */
        activeCategory && (() => {
          const activeCs = categoryStyle(activeCategory.name)
          const ActiveIcon = activeCs.icon
          const activePct = activeCategory.totalQuestions > 0
            ? Math.round((activeCategory.learned / activeCategory.totalQuestions) * 100)
            : 0

          return (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-5"
            >
              {/* Top Navigation & Breadcrumbs */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => selectCategory(null)}
                    className="rounded-lg h-9 gap-1.5 font-semibold text-xs border-border hover:bg-muted"
                  >
                    <ArrowLeft className="h-4 w-4" /> All Tracks
                  </Button>
                  <span className="text-muted-foreground text-sm">/</span>
                  <h2 className="font-bold text-lg sm:text-xl flex items-center gap-2 text-foreground">
                    <span className={`inline-flex p-1.5 rounded-lg bg-gradient-to-br ${activeCs.gradient} text-white shadow-sm`}>
                      <ActiveIcon className="h-4 w-4" />
                    </span>
                    {activeCategory.name}
                  </h2>
                </div>

                <div className="flex items-center gap-2">
                  {canManage && (
                    <Button onClick={openCreate} size="sm" className="bg-emerald-600 hover:bg-emerald-500 text-white">
                      <Plus className="h-4 w-4 mr-1.5" /> Add Topic to Track
                    </Button>
                  )}
                </div>
              </div>

              {/* Quick Track Switcher Bar (Horizontal scrollable chips) */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar text-xs">
                <button
                  onClick={() => selectCategory(null)}
                  className="shrink-0 px-3 py-1.5 rounded-lg font-medium border border-border bg-card hover:bg-muted text-muted-foreground transition-colors flex items-center gap-1"
                >
                  <ArrowLeft className="h-3 w-3" /> All
                </button>
                {categories.map((c) => {
                  const isCurrent = c.name === selectedCategory
                  const ccs = categoryStyle(c.name)
                  const CIcon = ccs.icon
                  return (
                    <button
                      key={c.name}
                      onClick={() => selectCategory(c.name)}
                      className={`shrink-0 px-3 py-1.5 rounded-lg font-medium transition-all flex items-center gap-1.5 ${
                        isCurrent
                          ? `bg-gradient-to-r ${ccs.gradient} text-white shadow-sm font-bold`
                          : 'border border-border bg-card hover:bg-muted text-foreground/80'
                      }`}
                    >
                      <CIcon className="h-3.5 w-3.5" />
                      <span>{c.name}</span>
                      <span
                        className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                          isCurrent ? 'bg-white/25 text-white' : 'bg-muted text-muted-foreground'
                        }`}
                      >
                        {c.topics.length}
                      </span>
                    </button>
                  )
                })}
              </div>

              {/* Track Info Card Banner */}
              <div className={`rounded-xl border-2 ${activeCs.border} bg-card/60 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4`}>
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="secondary" className="text-xs font-semibold">
                      {activeCategory.topics.length} Topics
                    </Badge>
                    <Badge variant="secondary" className="text-xs">
                      {activeCategory.totalQuestions} Questions
                    </Badge>
                    {activeCategory.mcqCount > 0 && (
                      <Badge className={`text-xs ${activeCs.chip} border-0`}>
                        {activeCategory.mcqCount} MCQs
                      </Badge>
                    )}
                    {activeCategory.learned > 0 && (
                      <Badge className="text-xs bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300">
                        ✓ {activeCategory.learned} learned ({activePct}%)
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Select any topic below to read interview questions, practice code, or solve MCQs.
                  </p>
                </div>

                {/* In-track search filter */}
                <div className="relative sm:w-64 shrink-0">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                  <Input
                    value={trackSearch}
                    onChange={(e) => setTrackSearch(e.target.value)}
                    placeholder={`Filter ${activeCategory.name}...`}
                    className="pl-8 pr-7 h-9 text-xs bg-card"
                  />
                  {trackSearch && (
                    <button
                      onClick={() => setTrackSearch('')}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </div>
              </div>

              {/* Topics Grid */}
              {activeTrackTopics.length === 0 ? (
                <div className="text-center py-12 rounded-xl border border-dashed text-muted-foreground text-sm">
                  {trackSearch ? `No topics in ${activeCategory.name} matching "${trackSearch}".` : 'No topics yet in this track.'}
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {activeTrackTopics.map((t, idx) => renderTopicCard(t, idx))}
                </div>
              )}
            </motion.div>
          )
        })()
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
