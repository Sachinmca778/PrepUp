'use client'

import { useCallback, useEffect, useMemo, useState, useRef } from 'react'
import {
  Search, Plus, RefreshCw, ListFilter, Upload, Tags, FileDown, ArrowUpDown, Star,
  BookOpenCheck, Repeat2, Code2, Clock, ChevronLeft, ChevronRight,
  Calendar, CalendarSearch, EyeOff, X, Filter, Archive, Check, ChevronDown, FolderOpen,
} from 'lucide-react'
import { setStudyContext } from './study-context'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import QuestionCard from './QuestionCard'
import QuestionFormDialog from './QuestionFormDialog'
import ImportDialog from './ImportDialog'
import type { CodeProblemItem, SolveTimeEntry } from './InlineCodeWorkspace'
import { useToast } from '@/hooks/use-toast'
import { getLocalDateString, getYesterdayDateString } from './helpers'
import { useStealth } from './stealth'
import type { Question, Topic, Note } from './types'

export default function QuestionBank({
  topics,
  questions,
  loading,
  initialTopicId,
  initialSearch = '',
  onQuestionsChange,
  onRefresh,
  onProgressUpdate,
  onNoteAdded,
  onNoteDeleted,
  onGoToTopics,
  canManage = false,
  onGoToCodeLab,
  myTopicIds = null,
  totalAllTopicsCount,
  onOpenMyTopics,
  archivedQuestions = [],
  archivedQuestionIds = [],
  onToggleArchiveQuestion,
}: {
  topics: Topic[]
  questions: Question[]
  loading: boolean
  initialTopicId: string
  initialSearch?: string
  onQuestionsChange: (q: Question[]) => void
  onRefresh: () => void
  onProgressUpdate: (questionId: number, status: string, confidence?: 'EASY' | 'MEDIUM' | 'HARD') => void
  onNoteAdded: (q: Question, note: Note) => void
  onNoteDeleted: (q: Question, noteId: number) => void
  onGoToTopics: () => void
  canManage?: boolean
  onGoToCodeLab?: (opts?: { tag?: string; slug?: string }) => void
  myTopicIds?: number[] | null
  totalAllTopicsCount?: number
  onOpenMyTopics?: () => void
  archivedQuestions?: Question[]
  archivedQuestionIds?: number[]
  onToggleArchiveQuestion?: (questionId: number) => void
}) {
  const { stealth } = useStealth()
  const [moduleFilter, setModuleFilter] = useState('all')
  const [topic, setTopic] = useState(initialTopicId)
  const [difficulty, setDifficulty] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [excludeLearned, setExcludeLearned] = useState(false)
  const [dateFilter, setDateFilter] = useState<'all' | 'today' | 'yesterday' | 'week' | 'custom'>('all')
  const [customDate, setCustomDate] = useState('')
  const [tagFilter, setTagFilter] = useState('')
  const [starFilter, setStarFilter] = useState('all')
  const [sortBy, setSortBy] = useState('default')
  const [search, setSearch] = useState(initialSearch)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(50)
  const listTopRef = useRef<HTMLDivElement>(null)
  const [addOpen, setAddOpen] = useState(false)
  const [importOpen, setImportOpen] = useState(false)
  const [topicPickerOpen, setTopicPickerOpen] = useState(false)
  const [topicSearch, setTopicSearch] = useState('')
  const { toast } = useToast()

  // ---- topic reading marks (server-side, multi-device) ----
  type ReadInfo = {
    topicId: number
    timesRead: number
    studySec: number
    lastReadAt: string
    dates: string[]
    revisions: { done: number; pending: number; nextDate: string | null }
  }
  const [readMap, setReadMap] = useState<Map<number, ReadInfo>>(new Map())
  const [marking, setMarking] = useState(false)

  const loadReads = useCallback(async () => {
    try {
      const res = await fetch('/api/reads')
      if (!res.ok) throw new Error()
      const data = await res.json()
      const m = new Map<number, ReadInfo>()
      for (const r of data.reads ?? []) m.set(r.topicId, r)
      setReadMap(m)
    } catch {
      /* silent */
    }
  }, [])

  useEffect(() => {
    loadReads()
  }, [loadReads])

  // ---- code problems map (LC number → full problem), solved ids & solve times ----
  const [lcProblemMap, setLcProblemMap] = useState<Map<number, CodeProblemItem>>(new Map())
  const [solvedProblemIds, setSolvedProblemIds] = useState<Set<number>>(new Set())
  const [solveTimes, setSolveTimes] = useState<Record<string, SolveTimeEntry>>({})

  useEffect(() => {
    fetch('/api/code')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!d?.problems) return
        const m = new Map<number, CodeProblemItem>()
        for (const p of d.problems as CodeProblemItem[]) {
          if (p.lcNum) m.set(Number(p.lcNum), p)
        }
        setLcProblemMap(m)
        const s = new Set<number>()
        for (const row of d.solved ?? []) s.add(Number(row.problemId))
        setSolvedProblemIds(s)
        if (d.solveTimes && typeof d.solveTimes === 'object') {
          setSolveTimes(d.solveTimes)
        }
      })
      .catch(() => {})
  }, [])

  const codeProblemFor = (q: Question): CodeProblemItem | null => {
    const m = q.question.match(/LC\s*#?\s*(\d+)/i)
    if (!m) return null
    return lcProblemMap.get(Number(m[1])) ?? null
  }

  const handleCodeSolved = useCallback(
    (key: string, solveTime: SolveTimeEntry | null, problemId: number | null) => {
      if (problemId !== null) {
        setSolvedProblemIds((prev) => {
          const next = new Set(prev)
          next.add(problemId)
          return next
        })
      }
      if (solveTime) {
        setSolveTimes((prev) => ({ ...prev, [key]: solveTime }))
      }
    },
    []
  )

  const markRead = async (topicId: number) => {
    setMarking(true)
    try {
      const res = await fetch('/api/reads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topicId }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data?.error)
      await loadReads()
      toast({
        title: `Topic completed — read ${data.timesRead} time${data.timesRead === 1 ? '' : 's'} ✅`,
        description: `Spaced revisions scheduled: tomorrow, in 3 days, in 7 days (+${data.xpGained} XP)`,
      })
    } catch {
      toast({ title: 'Failed to save progress', variant: 'destructive' })
    } finally {
      setMarking(false)
    }
  }

  useEffect(() => {
    setTopic(initialTopicId)
  }, [initialTopicId])

  // attribute study time to the selected topic
  useEffect(() => {
    setStudyContext({ topicId: topic === 'all' ? null : Number(topic) })
  }, [topic])

  useEffect(() => {
    if (initialSearch) setSearch(initialSearch)
  }, [initialSearch])

  // all distinct tags across the bank (most-asked pinned first, then most used)
  const allTags = useMemo(() => {
    const freq = new Map<string, number>()
    for (const q of questions) {
      for (const t of q.tags.split(',')) {
        const tag = t.trim().toLowerCase()
        if (tag) freq.set(tag, (freq.get(tag) ?? 0) + 1)
      }
    }
    const sorted = [...freq.entries()].sort((a, b) => {
      const rank = (tag: string) => (tag === 'most-asked' ? 0 : tag === '3-yoe' ? 1 : 2)
      const ra = rank(a[0])
      const rb = rank(b[0])
      if (ra !== rb) return ra - rb
      return b[1] - a[1]
    })
    return sorted.slice(0, 10).map((e) => e[0])
  }, [questions])

  // topics grouped by category for the dropdown
  const topicsByCategory = useMemo(() => {
    const map = new Map<string, Topic[]>()
    for (const t of topics) {
      const cat = t.category || 'General'
      if (!map.has(cat)) map.set(cat, [])
      map.get(cat)!.push(t)
    }
    return [...map.entries()]
  }, [topics])

  const topicStatsMap = useMemo(() => {
    const map = new Map<number, { total: number; learned: number; revise: number }>()
    for (const q of questions) {
      const s = map.get(q.topic.id) ?? { total: 0, learned: 0, revise: 0 }
      s.total++
      if (q.progress?.status === 'LEARNED') s.learned++
      else if (q.progress?.status === 'REVISE') s.revise++
      map.set(q.topic.id, s)
    }
    return map
  }, [questions])

  const totalLearnedAll = useMemo(
    () => questions.filter((q) => q.progress?.status === 'LEARNED').length,
    [questions]
  )

  const topicCategoryMap = useMemo(
    () => new Map(topics.map((t) => [t.id, t.category || 'General'])),
    [topics]
  )

  const moduleStats = useMemo(() => {
    const map = new Map<string, { total: number; learned: number }>()
    for (const q of questions) {
      const cat = topicCategoryMap.get(q.topic.id) ?? 'General'
      const cur = map.get(cat) ?? { total: 0, learned: 0 }
      cur.total++
      if (q.progress?.status === 'LEARNED') cur.learned++
      map.set(cat, cur)
    }
    return map
  }, [questions, topicCategoryMap])

  const filteredTopicsByCategory = useMemo(() => {
    const base =
      moduleFilter === 'all'
        ? topicsByCategory
        : topicsByCategory.filter(([cat]) => cat === moduleFilter)
    const q = topicSearch.trim().toLowerCase()
    if (!q) return base
    return base
      .map(([cat, list]) => {
        const catMatches = cat.toLowerCase().includes(q)
        const matching = catMatches
          ? list
          : list.filter((t) => t.name.toLowerCase().includes(q))
        return [cat, matching] as [string, Topic[]]
      })
      .filter(([, list]) => list.length > 0)
  }, [topicsByCategory, moduleFilter, topicSearch])

  const selectedTopicObj = useMemo(
    () => (topic === 'all' ? null : topics.find((t) => String(t.id) === topic) ?? null),
    [topics, topic]
  )

  const archivedSet = useMemo(() => new Set(archivedQuestionIds), [archivedQuestionIds])

  const filtered = useMemo(() => {
    let list = statusFilter === 'ARCHIVED' ? archivedQuestions : questions
    if (moduleFilter !== 'all') {
      list = list.filter((q) => (topicCategoryMap.get(q.topic.id) ?? 'General') === moduleFilter)
    }
    if (topic !== 'all') list = list.filter((q) => String(q.topic.id) === topic)
    if (difficulty !== 'all') list = list.filter((q) => q.difficulty === difficulty)

    // Status filter
    if (statusFilter === 'none') list = list.filter((q) => !q.progress)
    else if (statusFilter === 'unlearned') list = list.filter((q) => q.progress?.status !== 'LEARNED')
    else if (statusFilter !== 'all' && statusFilter !== 'ARCHIVED') {
      list = list.filter((q) => q.progress?.status === statusFilter)
    }

    // Dedicated Exclude Learned toggle
    if (excludeLearned) {
      list = list.filter((q) => q.progress?.status !== 'LEARNED')
    }

    // Date / Activity filter (when was it read/learned?)
    if (dateFilter !== 'all') {
      const todayStr = getLocalDateString()
      const yestStr = getYesterdayDateString()
      const nowMs = Date.now()
      const sevenDaysMs = 7 * 24 * 60 * 60 * 1000

      list = list.filter((q) => {
        if (!q.progress?.lastReviewedAt) return false
        const revDate = new Date(q.progress.lastReviewedAt)
        const qDateStr = getLocalDateString(revDate)

        if (dateFilter === 'today') return qDateStr === todayStr
        if (dateFilter === 'yesterday') return qDateStr === yestStr
        if (dateFilter === 'week') return (nowMs - revDate.getTime()) <= sevenDaysMs
        if (dateFilter === 'custom') return customDate ? qDateStr === customDate : true
        return true
      })
    }

    if (starFilter !== 'all') {
      const min = Number(starFilter)
      list = list.filter((q) => (q.starRating ?? 0) >= min)
    }
    if (tagFilter) list = list.filter((q) => q.tags.toLowerCase().split(',').map((t) => t.trim()).includes(tagFilter))
    if (search.trim()) {
      const s = search.toLowerCase()
      list = list.filter(
        (q) =>
          q.question.toLowerCase().includes(s) ||
          q.answer.toLowerCase().includes(s) ||
          (q.explanation?.toLowerCase().includes(s) ?? false) ||
          (q.hint?.toLowerCase().includes(s) ?? false) ||
          q.tags.toLowerCase().includes(s)
      )
    }

    const diffRank: Record<string, number> = { EASY: 0, MEDIUM: 1, HARD: 2 }
    const sorted = [...list]
    if (sortBy === 'newest') sorted.sort((a, b) => b.id - a.id)
    else if (sortBy === 'oldest') sorted.sort((a, b) => a.id - b.id)
    else if (sortBy === 'az') sorted.sort((a, b) => a.question.localeCompare(b.question))
    else if (sortBy === 'difficult') sorted.sort((a, b) => (diffRank[b.difficulty] ?? 1) - (diffRank[a.difficulty] ?? 1))
    else if (sortBy === 'easy') sorted.sort((a, b) => (diffRank[a.difficulty] ?? 1) - (diffRank[b.difficulty] ?? 1))
    else if (sortBy === 'stars') sorted.sort((a, b) => (b.starRating ?? 0) - (a.starRating ?? 0))
    else if (sortBy === 'recently-read') {
      sorted.sort((a, b) => {
        const ta = a.progress?.lastReviewedAt ? new Date(a.progress.lastReviewedAt).getTime() : 0
        const tb = b.progress?.lastReviewedAt ? new Date(b.progress.lastReviewedAt).getTime() : 0
        return tb - ta
      })
    }
    return sorted
  }, [questions, archivedQuestions, moduleFilter, topicCategoryMap, topic, difficulty, statusFilter, excludeLearned, dateFilter, customDate, tagFilter, starFilter, sortBy, search])

  // Reset to page 1 whenever any filter or search changes
  useEffect(() => {
    setPage(1)
  }, [moduleFilter, topic, difficulty, statusFilter, excludeLearned, dateFilter, customDate, tagFilter, starFilter, sortBy, search])

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))

  // Clamp page if list shrinks
  useEffect(() => {
    if (page > totalPages) {
      setPage(totalPages)
    }
  }, [page, totalPages])

  const startIndex = (page - 1) * pageSize
  const endIndex = Math.min(startIndex + pageSize, filtered.length)
  const pageQuestions = useMemo(() => {
    return filtered.slice(startIndex, endIndex)
  }, [filtered, startIndex, endIndex])

  const changePage = (p: number) => {
    const next = Math.max(1, Math.min(p, totalPages))
    setPage(next)
    if (listTopRef.current) {
      listTopRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  const pageNumbers = useMemo(() => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1)
    }
    const pages: (number | string)[] = []
    if (page <= 4) {
      pages.push(1, 2, 3, 4, 5, '...', totalPages)
    } else if (page >= totalPages - 3) {
      pages.push(1, '...', totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages)
    } else {
      pages.push(1, '...', page - 1, page, page + 1, '...', totalPages)
    }
    return pages
  }, [page, totalPages])

  const renderPagination = (position: 'top' | 'bottom') => {
    if (filtered.length <= 25 && totalPages <= 1) return null
    return (
      <div className={`flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground ${position === 'top' ? 'py-1' : 'pt-4 border-t'}`}>
        <div className="flex items-center gap-2">
          <span>
            Showing <strong className="text-foreground">{filtered.length > 0 ? startIndex + 1 : 0}–{endIndex}</strong> of <strong className="text-foreground">{filtered.length}</strong> questions
          </span>
          <span className="hidden sm:inline">·</span>
          <div className="flex items-center gap-1.5">
            <span className="hidden sm:inline">Per page:</span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value))
                setPage(1)
              }}
              className="bg-card border rounded px-2 py-1 text-xs text-foreground cursor-pointer focus:outline-none focus:ring-1 focus:ring-emerald-500"
            >
              <option value={25}>25 / page</option>
              <option value={50}>50 / page</option>
              <option value={100}>100 / page</option>
            </select>
          </div>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center gap-1 flex-wrap justify-center">
            <Button
              variant="outline"
              size="sm"
              onClick={() => changePage(page - 1)}
              disabled={page <= 1}
              className="h-8 px-2.5 text-xs gap-1"
            >
              <ChevronLeft className="h-3.5 w-3.5" /> Prev
            </Button>

            {pageNumbers.map((p, idx) =>
              p === '...' ? (
                <span key={`ellipsis-${idx}`} className="px-2 py-1 text-xs text-muted-foreground">
                  …
                </span>
              ) : (
                <button
                  key={`page-${p}`}
                  onClick={() => changePage(Number(p))}
                  className={`h-8 min-w-[32px] px-2 rounded-md font-medium text-xs transition-colors ${
                    page === p
                      ? 'bg-emerald-600 text-white font-bold shadow-sm'
                      : 'hover:bg-muted text-foreground border border-transparent hover:border-border'
                  }`}
                >
                  {p}
                </button>
              )
            )}

            <Button
              variant="outline"
              size="sm"
              onClick={() => changePage(page + 1)}
              disabled={page >= totalPages}
              className="h-8 px-2.5 text-xs gap-1"
            >
              Next <ChevronRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        )}
      </div>
    )
  }

  const currentTopic = topic !== 'all' ? topics.find((t) => String(t.id) === topic) : undefined
  const readInfo = currentTopic ? readMap.get(currentTopic.id) : undefined

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Filters */}
      <div className="rounded-xl border bg-card p-3 sm:p-4 space-y-3">
        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search questions, answers, or keywords..."
              className="pl-9 pr-8"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Module (Category) Filter */}
          <Select
            value={moduleFilter}
            onValueChange={(val) => {
              setModuleFilter(val)
              if (val !== 'all' && topic !== 'all') {
                const cat = topicCategoryMap.get(Number(topic))
                if (cat !== val) setTopic('all')
              }
            }}
          >
            <SelectTrigger className="w-full sm:w-[210px] bg-background">
              <SelectValue placeholder="All Modules" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">
                All Modules ({topicsByCategory.length})
              </SelectItem>
              {topicsByCategory.map(([cat]) => {
                const ms = moduleStats.get(cat)
                return (
                  <SelectItem key={cat} value={cat}>
                    {cat} {ms ? `(${ms.learned}/${ms.total})` : ''}
                  </SelectItem>
                )
              })}
            </SelectContent>
          </Select>

          {/* Searchable Topic Picker with Progress Signal */}
          <Popover
            open={topicPickerOpen}
            onOpenChange={(o) => {
              setTopicPickerOpen(o)
              if (!o) setTopicSearch('')
            }}
          >
            <PopoverTrigger asChild>
              <Button
                type="button"
                variant="outline"
                role="combobox"
                aria-expanded={topicPickerOpen}
                className="w-full sm:w-[290px] justify-between h-9 px-3 text-sm font-normal bg-background"
              >
                <span className="flex items-center gap-2 min-w-0">
                  <FolderOpen className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                  <span className="truncate font-medium">
                    {selectedTopicObj ? selectedTopicObj.name : 'All Topics'}
                  </span>
                </span>
                <span className="flex items-center gap-1.5 shrink-0 ml-2">
                  {selectedTopicObj ? (() => {
                    const st = topicStatsMap.get(selectedTopicObj.id)
                    const learned = st?.learned ?? selectedTopicObj.learned ?? 0
                    const total = st?.total ?? selectedTopicObj.totalQuestions
                    const done = total > 0 && learned >= total
                    return (
                      <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold tabular-nums ${
                        done
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                          : 'bg-muted text-muted-foreground'
                      }`}>
                        {learned}/{total}
                      </span>
                    )
                  })() : (
                    <span className="rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground tabular-nums">
                      {totalLearnedAll}/{questions.length}
                    </span>
                  )}
                  <ChevronDown className="h-3.5 w-3.5 opacity-60" />
                </span>
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[330px] sm:w-[380px] p-0" align="start">
              <div className="p-2 border-b bg-muted/20">
                <div className="relative">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                  <Input
                    value={topicSearch}
                    onChange={(e) => setTopicSearch(e.target.value)}
                    placeholder="Search topic (e.g. Redis, DSA, Spring, SQL)..."
                    className="h-8 pl-8 pr-7 text-xs bg-background"
                    autoFocus
                  />
                  {topicSearch && (
                    <button
                      type="button"
                      onClick={() => setTopicSearch('')}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </div>
              </div>
              <div className="max-h-[340px] overflow-y-auto p-1.5 space-y-1">
                <button
                  type="button"
                  onClick={() => {
                    setTopic('all')
                    setTopicPickerOpen(false)
                  }}
                  className={`w-full flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-xs transition-colors text-left ${
                    topic === 'all'
                      ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 font-semibold'
                      : 'hover:bg-muted/70'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Check className={`h-3.5 w-3.5 ${topic === 'all' ? 'opacity-100 text-emerald-600' : 'opacity-0'}`} />
                    <span>All Topics ({topics.length})</span>
                  </span>
                  <span className="text-[11px] font-medium text-muted-foreground tabular-nums">
                    {totalLearnedAll}/{questions.length} read
                  </span>
                </button>

                {filteredTopicsByCategory.length === 0 ? (
                  <p className="text-xs text-muted-foreground text-center py-6">
                    No topics matched &quot;{topicSearch}&quot;
                  </p>
                ) : (
                  filteredTopicsByCategory.map(([cat, list]) => (
                    <div key={cat} className="pt-1.5">
                      <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                        {cat}
                      </div>
                      <div className="space-y-0.5">
                        {list.map((t) => {
                          const st = topicStatsMap.get(t.id)
                          const learned = st?.learned ?? t.learned ?? 0
                          const total = st?.total ?? t.totalQuestions
                          const pct = total > 0 ? Math.round((learned / total) * 100) : 0
                          const isDone = total > 0 && learned >= total
                          const isSelected = String(t.id) === topic
                          return (
                            <button
                              key={t.id}
                              type="button"
                              onClick={() => {
                                setTopic(String(t.id))
                                setTopicPickerOpen(false)
                              }}
                              className={`w-full flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-xs transition-colors text-left ${
                                isSelected
                                  ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 font-semibold'
                                  : 'hover:bg-muted/70'
                              }`}
                            >
                              <div className="flex items-center gap-2 min-w-0 flex-1">
                                <Check className={`h-3.5 w-3.5 shrink-0 ${isSelected ? 'opacity-100 text-emerald-600' : 'opacity-0'}`} />
                                <div className="min-w-0 flex-1">
                                  <div className="truncate">{t.name}</div>
                                  <div className="mt-1 h-1 w-full rounded-full bg-muted overflow-hidden">
                                    <div
                                      className={`h-full rounded-full transition-all ${
                                        isDone ? 'bg-emerald-500' : 'bg-sky-500'
                                      }`}
                                      style={{ width: `${pct}%` }}
                                    />
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center gap-1.5 shrink-0">
                                <span
                                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold tabular-nums ${
                                    isDone
                                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300'
                                      : learned > 0
                                        ? 'bg-sky-100 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300'
                                        : 'bg-muted text-muted-foreground'
                                  }`}
                                >
                                  {isDone ? `✓ ${learned}/${total}` : `${learned}/${total} read`}
                                </span>
                              </div>
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </PopoverContent>
          </Popover>

          <div className="flex gap-2 shrink-0">
            {canManage && (
              <Button onClick={() => setAddOpen(true)} size="sm" className="h-9 shrink-0" disabled={topics.length === 0}>
                <Plus className="h-4 w-4 mr-1" /> Add
              </Button>
            )}
            {canManage && (
              <Button variant="outline" size="sm" onClick={() => setImportOpen(true)} className="h-9 shrink-0">
                <Upload className="h-4 w-4 mr-1" /> Import
              </Button>
            )}
            <Button
              variant="outline"
              size="sm"
              className="h-9 shrink-0"
              title="Download your bank as CSV — opens in Excel, imports into Anki"
              onClick={async () => {
                try {
                  const res = await fetch('/api/export')
                  if (!res.ok) throw new Error()
                  const blob = await res.blob()
                  const url = URL.createObjectURL(blob)
                  const a = document.createElement('a')
                  a.href = url
                  a.download = `preppup-anki-${new Date().toISOString().slice(0, 10)}.csv`
                  a.click()
                  URL.revokeObjectURL(url)
                } catch {
                  /* silent */
                }
              }}
            >
              <FileDown className="h-4 w-4 mr-1" /> CSV
            </Button>
          </div>
        </div>

        {/* Status Quick Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              ['all', 'All'],
              ['none', 'New'],
              ['LEARNED', '✓ Learned'],
              ['REVISE', '↻ Revise'],
              ['BOOKMARK', '★ Saved'],
              ['unlearned', 'Not Learned'],
            ] as const
          ).map(([val, label]) => (
            <button
              key={val}
              type="button"
              onClick={() => setStatusFilter(val)}
              className={`h-7 px-2.5 rounded-full text-xs font-medium transition-colors border ${
                statusFilter === val
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                  : 'bg-muted/40 border-border/80 text-muted-foreground hover:bg-muted hover:text-foreground'
              }`}
            >
              {label}
            </button>
          ))}

          {onToggleArchiveQuestion && (
            <button
              type="button"
              onClick={() => setStatusFilter(statusFilter === 'ARCHIVED' ? 'all' : 'ARCHIVED')}
              className={`h-7 px-2.5 rounded-full text-xs font-medium transition-colors border inline-flex items-center gap-1 ${
                statusFilter === 'ARCHIVED'
                  ? 'bg-amber-600 text-white border-amber-600 shadow-xs'
                  : 'bg-muted/40 border-border/80 text-muted-foreground hover:bg-muted hover:text-foreground'
              }`}
              title="Show archived questions to review or unarchive"
            >
              <Archive className="h-3 w-3" />
              Archived ({archivedQuestions.length})
            </button>
          )}

          <button
            type="button"
            onClick={() => setExcludeLearned(!excludeLearned)}
            className={`h-7 px-2.5 rounded-full text-xs font-medium transition-colors border inline-flex items-center gap-1 ml-auto ${
              excludeLearned
                ? 'bg-rose-600 text-white border-rose-600 shadow-xs'
                : 'bg-muted/40 border-border/80 text-muted-foreground hover:bg-muted hover:text-foreground'
            }`}
            title="Hide questions already marked Learned (Exclude Learned)"
          >
            <EyeOff className="h-3 w-3" />
            <span>Exclude Learned</span>
          </button>
        </div>

        {/* Secondary Filters */}
        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-border/60">
          <ListFilter className="hidden sm:block h-3.5 w-3.5 text-muted-foreground shrink-0" />
          <Select value={difficulty} onValueChange={setDifficulty}>
            <SelectTrigger className="flex-1 min-w-[115px] sm:flex-none sm:w-[125px] h-8 text-xs">
              <SelectValue placeholder="Difficulty" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Levels</SelectItem>
              <SelectItem value="EASY">Easy</SelectItem>
              <SelectItem value="MEDIUM">Medium</SelectItem>
              <SelectItem value="HARD">Hard</SelectItem>
            </SelectContent>
          </Select>

          <Select value={dateFilter} onValueChange={(v: any) => setDateFilter(v)}>
            <SelectTrigger className="w-[155px] sm:w-[175px] h-9 text-xs sm:text-sm">
              <Calendar className="h-3.5 w-3.5 text-emerald-600 shrink-0 mr-1" />
              <SelectValue placeholder="Reviewed Date" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">📅 All Time</SelectItem>
              <SelectItem value="today">⚡ Reviewed Today</SelectItem>
              <SelectItem value="yesterday">⏪ Reviewed Yesterday</SelectItem>
              <SelectItem value="week">📆 Last 7 Days</SelectItem>
              <SelectItem value="custom">🎯 Specific Date</SelectItem>
            </SelectContent>
          </Select>

          {dateFilter === 'custom' && (
            <div className="flex items-center gap-1.5 bg-card border rounded-lg px-2.5 h-9 shrink-0 shadow-sm">
              <CalendarSearch className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
              <input
                type="date"
                value={customDate}
                onChange={(e) => setCustomDate(e.target.value)}
                className="bg-transparent text-xs text-foreground focus:outline-none"
              />
              {customDate && (
                <button
                  type="button"
                  onClick={() => setCustomDate('')}
                  className="p-0.5 text-muted-foreground hover:text-foreground"
                  title="Clear date"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>
          )}

          <Select value={starFilter} onValueChange={setStarFilter}>
            <SelectTrigger className="w-[110px] h-9 text-sm">
              <Star className="h-3.5 w-3.5 text-amber-500 shrink-0" />
              <SelectValue placeholder="Stars" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Any rating</SelectItem>
              <SelectItem value="1">★ 1+ stars</SelectItem>
              <SelectItem value="2">★★ 2+ stars</SelectItem>
              <SelectItem value="3">★★★ 3+ stars</SelectItem>
              <SelectItem value="4">★★★★ 4+ stars</SelectItem>
              <SelectItem value="5">★★★★★ 5 stars</SelectItem>
            </SelectContent>
          </Select>

          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-[140px] h-9 text-sm">
              <ArrowUpDown className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
              <SelectValue placeholder="Sort" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="default">Default order</SelectItem>
              <SelectItem value="recently-read">🕒 Recently Read first</SelectItem>
              <SelectItem value="newest">Newest first</SelectItem>
              <SelectItem value="oldest">Oldest first</SelectItem>
              <SelectItem value="az">A → Z</SelectItem>
              <SelectItem value="difficult">Hardest first</SelectItem>
              <SelectItem value="easy">Easiest first</SelectItem>
              <SelectItem value="stars">Top rated</SelectItem>
            </SelectContent>
          </Select>

          {onOpenMyTopics && (
            <Button
              variant="outline"
              size="sm"
              className={`h-9 text-xs ${
                myTopicIds ? 'border-emerald-300 text-emerald-700 dark:text-emerald-300' : ''
              }`}
              onClick={onOpenMyTopics}
            >
              <Filter className="h-3.5 w-3.5 mr-1.5" />
              {myTopicIds && totalAllTopicsCount
                ? `My Track (${topics.length}/${totalAllTopicsCount})`
                : 'Select My Topics'}
            </Button>
          )}

          <Button variant="ghost" size="sm" className="h-9 ml-auto" onClick={onRefresh}>
            <RefreshCw className="h-4 w-4 mr-1.5" /> Refresh
          </Button>
        </div>

        {allTags.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <Tags className="h-3.5 w-3.5 text-muted-foreground mr-0.5" />
            {allTags.map((t) => {
              const isMostAsked = t === 'most-asked'
              const is3Yoe = t === '3-yoe'
              const active = tagFilter === t
              return (
                <button
                  key={t}
                  onClick={() => setTagFilter(active ? '' : t)}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    active
                      ? isMostAsked && !stealth
                        ? 'bg-rose-600 text-white shadow-sm'
                        : is3Yoe && !stealth
                          ? 'bg-indigo-600 text-white shadow-sm'
                          : 'bg-teal-600 text-white'
                      : isMostAsked && !stealth
                        ? 'bg-rose-100/90 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 border border-rose-300/70 dark:border-rose-800/70 hover:bg-rose-200/80 dark:hover:bg-rose-900/60 font-semibold'
                        : is3Yoe && !stealth
                          ? 'bg-indigo-100/90 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 border border-indigo-300/70 dark:border-indigo-800/70 hover:bg-indigo-200/80 dark:hover:bg-indigo-900/60 font-semibold'
                          : 'bg-muted/70 text-muted-foreground hover:bg-muted hover:text-foreground'
                  }`}
                >
                  {isMostAsked
                    ? stealth
                      ? '#core-reference'
                      : '🔥 Most Asked'
                    : is3Yoe
                      ? stealth
                        ? '#senior-ref'
                        : '💼 3+ YOE'
                      : `#${t}`}
                </button>
              )
            })}
          </div>
        )}
      </div>

      {/* TOPIC READING MARK */}
      {currentTopic && (
        <div className="rounded-xl border bg-card p-3 sm:p-4 flex flex-wrap items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-700 text-white">
            <BookOpenCheck className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold truncate">{currentTopic.name}</p>
            <p className="text-xs text-muted-foreground flex flex-wrap items-center gap-x-2">
              {readInfo ? (
                <>
                  <span>✅ Read {readInfo.timesRead} time{readInfo.timesRead === 1 ? '' : 's'}</span>
                  {readInfo.studySec > 0 && (
                    <span className="inline-flex items-center gap-0.5"><Clock className="h-3 w-3" /> {Math.max(1, Math.round(readInfo.studySec / 60))} min spent</span>
                  )}
                  {readInfo.revisions.pending > 0 && (
                    <span className="inline-flex items-center gap-0.5"><Repeat2 className="h-3 w-3 text-violet-500" /> {readInfo.revisions.pending} revision pending{readInfo.revisions.nextDate ? ` (next: ${readInfo.revisions.nextDate})` : ''}</span>
                  )}
                </>
              ) : (
                <span>Not read yet — mark as read once completed</span>
              )}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {currentTopic.category === 'DSA & Problem Solving' && onGoToCodeLab && (
              <Button variant="outline" size="sm" onClick={() => onGoToCodeLab()}>
                <Code2 className="h-4 w-4 mr-1.5" /> Code Lab
              </Button>
            )}
            <Button size="sm" disabled={marking} onClick={() => markRead(currentTopic.id)}>
              <BookOpenCheck className="h-4 w-4 mr-1.5" />
              {marking ? 'Saving…' : readInfo ? `Mark Read (${readInfo.timesRead + 1}x)` : 'Mark as Read'}
            </Button>
          </div>
        </div>
      )}

      {/* Anchor for scroll to top of list on page change */}
      <div ref={listTopRef} />

      {/* Count & Top Pagination */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            <span className="font-semibold text-foreground">{filtered.length}</span> questions
            {filtered.length > 0 && (
              <span className="text-xs text-muted-foreground ml-1.5">
                (Page {page} of {totalPages})
              </span>
            )}
          </p>
          {(search || tagFilter || moduleFilter !== 'all' || topic !== 'all' || difficulty !== 'all' || statusFilter !== 'all' || starFilter !== 'all' || sortBy !== 'default' || excludeLearned || dateFilter !== 'all' || customDate) && (
            <button
              onClick={() => {
                setSearch('')
                setTagFilter('')
                setModuleFilter('all')
                setTopic('all')
                setDifficulty('all')
                setStatusFilter('all')
                setExcludeLearned(false)
                setDateFilter('all')
                setCustomDate('')
                setStarFilter('all')
                setSortBy('default')
              }}
              className="text-xs text-emerald-600 dark:text-emerald-400 hover:underline"
            >
              Clear filters
            </button>
          )}
        </div>
        {renderPagination('top')}
      </div>

      {/* List */}
      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-24 rounded-xl bg-muted animate-pulse" />
          ))}
        </div>
      ) : topics.length === 0 ? (
        <div className="text-center py-16 rounded-xl border border-dashed">
          <p className="text-4xl mb-3">📚</p>
          <p className="font-medium mb-1">No topics yet</p>
          <p className="text-sm text-muted-foreground mb-4">Create a topic first, then add questions</p>
          <Button variant="outline" size="sm" onClick={onGoToTopics} className="text-emerald-600 border-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950">
            Go to Topics
          </Button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 rounded-xl border border-dashed">
          <p className="text-4xl mb-3">🔍</p>
          <p className="font-medium mb-1">No questions found</p>
          <p className="text-sm text-muted-foreground">
            Change filters, or add your own questions
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="space-y-3">
            {pageQuestions.map((q) => {
              const cp = codeProblemFor(q)
              const solveTimeInfo = cp ? solveTimes[`p:${cp.id}`] ?? null : solveTimes[`q:${q.id}`] ?? null
              return (
                <QuestionCard
                  key={q.id}
                  question={q}
                  topics={topics}
                  canManage={canManage}
                  codeSlug={cp?.slug ?? null}
                  codeProblem={cp}
                  isCodeSolved={cp ? solvedProblemIds.has(cp.id) : !!solveTimeInfo}
                  solveTimeInfo={solveTimeInfo}
                  onCodeSolved={handleCodeSolved}
                  onGoToCodeLab={onGoToCodeLab}
                  isArchived={archivedSet.has(q.id)}
                  onToggleArchive={onToggleArchiveQuestion}
                  onQuestionUpdated={(updated) =>
                    onQuestionsChange(questions.map((x) => (x.id === updated.id ? updated : x)))
                  }
                  onQuestionDeleted={(id) => onQuestionsChange(questions.filter((x) => x.id !== id))}
                  onProgressUpdate={onProgressUpdate}
                  onNoteAdded={onNoteAdded}
                  onNoteDeleted={onNoteDeleted}
                />
              )
            })}
          </div>

          {/* Bottom Pagination */}
          {renderPagination('bottom')}
        </div>
      )}

      {addOpen && (
        <QuestionFormDialog
          topics={topics}
          defaultTopicId={topic !== 'all' ? topic : undefined}
          onClose={() => setAddOpen(false)}
          onSaved={(q, isNew) => {
            setAddOpen(false)
            if (isNew) onQuestionsChange([q, ...questions])
            else onQuestionsChange(questions.map((x) => (x.id === q.id ? q : x)))
            onRefresh()
          }}
        />
      )}

      {importOpen && (
        <ImportDialog
          topics={topics}
          onClose={() => setImportOpen(false)}
          onImported={() => {
            setImportOpen(false)
            onRefresh()
          }}
        />
      )}
    </div>
  )
}
