'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  CalendarDays, ChevronLeft, ChevronRight, Plus, Trash2, CheckCircle2,
  CircleDashed, Circle, Clock, Target, NotebookPen, Sun, Sunset,
  CheckCheck, XCircle, Sparkles, CalendarCheck, Repeat2,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useToast } from '@/hooks/use-toast'
import HabitRhythm, { type HabitRhythmState } from '@/components/prep/HabitRhythm'
import type { Topic } from '@/components/prep/types'

type PlanItem = {
  id: number
  date: string
  title: string
  topicId: number | null
  topic: { id: number; name: string; color: string; icon: string } | null
  targetCount: number
  doneCount: number
  status: 'PENDING' | 'DONE' | 'SKIPPED' | string
  notes: string
  position: number
  kind?: string
  refKey?: string
}

type DayReview = {
  id: number
  date: string
  mood: string
  win: string
  miss: string
  tomorrowNote: string
}

type DayAgg = {
  studySec: number
  sources: string[]
  topicIds: number[]
  topicNames?: string[]
  total: number
  done: number
  skipped: number
  unplanned?: number
}

type StudySessionItem = {
  id: number
  date: string
  durationSec: number
  source: string
  startedAt: string
  endedAt: string | null
  topicId: number | null
  topic: { id: number; name: string; color: string } | null
}

type PlannerData = {
  month: string
  items: PlanItem[]
  days: Record<string, DayAgg>
  reviews: DayReview[]
  sessions?: StudySessionItem[]
}

function readCachedPlanner(m: string): PlannerData | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.sessionStorage.getItem(`prepup_planner_${m}`)
    return raw ? (JSON.parse(raw) as PlannerData) : null
  } catch {
    return null
  }
}

function fmtIstTime(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    })
  } catch {
    return ''
  }
}

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

function localDate(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function fmtMin(sec: number) {
  if (sec <= 0) return ''
  if (sec < 60) return `${Math.round(sec)}s`
  const m = Math.round(sec / 60)
  if (m < 60) return `${m}m`
  const h = Math.floor(m / 60)
  return `${h}h ${m % 60}m`
}

function monthLabel(month: string) {
  const [y, m] = month.split('-').map(Number)
  return new Date(y, m - 1, 1).toLocaleString('en-IN', { month: 'long', year: 'numeric' })
}

const MOODS = [
  { key: 'GREAT', label: 'Great', cls: 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-300' },
  { key: 'GOOD', label: 'Good', cls: 'bg-sky-100 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 border-sky-300' },
  { key: 'OK', label: 'Okay', cls: 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-300' },
  { key: 'LOW', label: 'Low', cls: 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border-rose-300' },
]

export default function PlannerTab({
  topics,
  onGoToTopic,
}: {
  topics: Topic[]
  onGoToTopic?: (topicId: number) => void
}) {
  const today = localDate()
  const [month, setMonth] = useState(() => today.slice(0, 7))
  const [selected, setSelected] = useState(today)
  const [data, setData] = useState<PlannerData | null>(() => readCachedPlanner(today.slice(0, 7)))
  const [loading, setLoading] = useState(() => !readCachedPlanner(today.slice(0, 7)))
  const [saving, setSaving] = useState(false)

  // add-item form
  const [title, setTitle] = useState('')
  const [topicId, setTopicId] = useState('none')
  const [targetCount, setTargetCount] = useState('')

  // end-of-day review form
  const [review, setReview] = useState(() => {
    const cached = readCachedPlanner(today.slice(0, 7))
    const r = cached?.reviews?.find((x) => x.date === today)
    return { mood: r?.mood ?? '', win: r?.win ?? '', miss: r?.miss ?? '', tomorrowNote: r?.tomorrowNote ?? '' }
  })

  const { toast } = useToast()
  const [dateModalOpen, setDateModalOpen] = useState(false)

  const syncReviewFor = useCallback((nextData: PlannerData | null, dateStr: string) => {
    if (!nextData) return
    const r = nextData.reviews.find((x) => x.date === dateStr)
    setReview({ mood: r?.mood ?? '', win: r?.win ?? '', miss: r?.miss ?? '', tomorrowNote: r?.tomorrowNote ?? '' })
  }, [])

  const selectedRef = useRef(selected)
  useEffect(() => {
    selectedRef.current = selected
  }, [selected])

  const selectDate = (dateStr: string) => {
    selectedRef.current = dateStr
    setSelected(dateStr)
    syncReviewFor(data, dateStr)
  }

  const load = useCallback(async (m: string, forceSync = false) => {
    try {
      const res = await fetch(`/api/planner?month=${m}${forceSync ? '&sync=1' : ''}`)
      if (!res.ok) throw new Error()
      const json = (await res.json()) as PlannerData
      setData(json)
      syncReviewFor(json, selectedRef.current)
      try {
        window.sessionStorage.setItem(`prepup_planner_${m}`, JSON.stringify(json))
      } catch {
        // ignore quota errors
      }
    } catch {
      toast({ title: 'Failed to load planner', variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }, [toast, syncReviewFor])

  useEffect(() => {
    let active = true
    Promise.resolve().then(() => {
      if (active) void load(month)
    })
    return () => {
      active = false
    }
  }, [month, load])

  useEffect(() => {
    const onRefresh = () => {
      void load(month)
    }
    window.addEventListener('preppup-refresh', onRefresh)
    return () => window.removeEventListener('preppup-refresh', onRefresh)
  }, [month, load])

  const shiftMonth = (delta: number) => {
    const [y, m] = month.split('-').map(Number)
    const d = new Date(y, m - 1 + delta, 1)
    const nextMonth = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    const cached = readCachedPlanner(nextMonth)
    if (cached) {
      setData(cached)
      syncReviewFor(cached, selected)
      setLoading(false)
    } else {
      setLoading(true)
    }
    setMonth(nextMonth)
  }

  // ---- calendar grid (Monday first) ----
  const grid = useMemo(() => {
    const [y, m] = month.split('-').map(Number)
    const first = new Date(y, m - 1, 1)
    const daysInMonth = new Date(y, m, 0).getDate()
    const lead = (first.getDay() + 6) % 7 // Monday=0
    const cells: { date: string | null }[] = []
    for (let i = 0; i < lead; i++) cells.push({ date: null })
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({ date: `${month}-${String(d).padStart(2, '0')}` })
    }
    while (cells.length % 7 !== 0) cells.push({ date: null })
    return cells
  }, [month])

  const itemsByDate = useMemo(() => {
    const map: Record<string, PlanItem[]> = {}
    for (const item of data?.items ?? []) {
      if (!map[item.date]) map[item.date] = []
      map[item.date].push(item)
    }
    return map
  }, [data])

  const dayItems = useMemo(
    () => itemsByDate[selected] ?? [],
    [itemsByDate, selected]
  )
  const daySessions = useMemo(
    () => (data?.sessions ?? []).filter((s) => s.date === selected),
    [data, selected]
  )
  const dayAgg = data?.days?.[selected]
  const dayReview = data?.reviews?.find((r) => r.date === selected)
  const selectedIsPast = selected < today
  const selectedIsToday = selected === today
  const [syncing, setSyncing] = useState(false)

  // ---- actions ----
  const syncActivity = async () => {
    setSyncing(true)
    try {
      const res = await fetch('/api/planner', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'sync', date: selected }),
      })
      if (!res.ok) throw new Error()
      await load(month)
      toast({ title: 'Activity synced', description: `Updated unplanned study for ${selected}` })
    } catch {
      toast({ title: 'Failed to sync activity', variant: 'destructive' })
    } finally {
      setSyncing(false)
    }
  }

  const addItem = async () => {
    const t = title.trim()
    if (!t) {
      toast({ title: 'Please enter a plan title', variant: 'destructive' })
      return
    }
    setSaving(true)
    try {
      const res = await fetch('/api/planner', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date: selected,
          title: t,
          topicId: topicId === 'none' ? null : Number(topicId),
          targetCount: targetCount ? Number(targetCount) : 0,
        }),
      })
      if (!res.ok) throw new Error()
      setTitle('')
      setTopicId('none')
      setTargetCount('')
      await load(month)
      toast({ title: 'Plan added', description: `For ${selected}` })
    } catch {
      toast({ title: 'Failed to add plan item', variant: 'destructive' })
    } finally {
      setSaving(false)
    }
  }

  const setItemStatus = async (item: PlanItem, status: string) => {
    try {
      const res = await fetch('/api/planner', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: item.id, status }),
      })
      if (!res.ok) throw new Error()
      await load(month)
    } catch {
      toast({ title: 'Failed to update status', variant: 'destructive' })
    }
  }

  const setItemDoneCount = async (item: PlanItem, doneCount: number) => {
    try {
      const res = await fetch('/api/planner', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: item.id, doneCount }),
      })
      if (!res.ok) throw new Error()
      await load(month)
    } catch {
      toast({ title: 'Failed to update count', variant: 'destructive' })
    }
  }

  const deleteItem = async (id: number) => {
    try {
      const res = await fetch(`/api/planner?id=${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error()
      await load(month)
    } catch {
      toast({ title: 'Failed to delete item', variant: 'destructive' })
    }
  }

  const saveReview = async () => {
    setSaving(true)
    try {
      const res = await fetch('/api/planner/review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date: selected, ...review }),
      })
      if (!res.ok) throw new Error()
      await load(month)
      toast({ title: 'Day review saved' })
    } catch {
      toast({ title: 'Failed to save review', variant: 'destructive' })
    } finally {
      setSaving(false)
    }
  }

  // effective status for display: past PENDING items count as missed
  const effStatus = (item: PlanItem): string => {
    if (item.status !== 'PENDING') return item.status
    if (item.date < today) return 'MISSED'
    return 'PENDING'
  }

  const dayColor = (date: string) => {
    const agg = data?.days?.[date]
    if (!agg) return ''
    if (agg.total > 0 && agg.done === agg.total) return 'bg-emerald-500/10'
    if (agg.studySec > 0) return 'bg-sky-500/5'
    return ''
  }

  const selectedDateLabel = useMemo(() => {
    const [y, m, d] = selected.split('-').map(Number)
    const dt = new Date(y, m - 1, d)
    const label = dt.toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'short' })
    if (selectedIsToday) return `Today — ${label}`
    if (selectedIsPast) return label
    return label
  }, [selected, selectedIsToday, selectedIsPast])

  return (
    <div className="space-y-4">
      {/* HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-indigo-700 text-white shadow-md">
            <CalendarDays className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-bold text-lg leading-tight">Study Planner</h2>
            <p className="text-xs text-muted-foreground">Daily goals · progress tracking · end-of-day review</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => shiftMonth(-1)} aria-label="Previous month">
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="text-sm font-semibold min-w-[140px] text-center">{monthLabel(month)}</span>
          <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => shiftMonth(1)} aria-label="Next month">
            <ChevronRight className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="h-8"
            onClick={() => {
              const t = localDate()
              setMonth(t.slice(0, 7))
              setSelected(t)
            }}
          >
            <CalendarCheck className="h-4 w-4 mr-1" /> Today
          </Button>
        </div>
      </div>

      {/* LIFE & DEV RHYTHM (DAY / WEEK / MONTH) */}
      <HabitRhythm />

      <div className="grid lg:grid-cols-[1fr_400px] gap-4 items-start">
        {/* CALENDAR GRID */}
        <div className="rounded-2xl border bg-card overflow-hidden">
          <div className="grid grid-cols-7 border-b bg-muted/40">
            {WEEKDAYS.map((w) => (
              <div key={w} className="text-center text-[11px] font-semibold text-muted-foreground py-2">
                {w}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7">
            {grid.map((cell, idx) => {
              if (!cell.date) return <div key={idx} className="min-h-[96px] sm:min-h-[118px] border-b border-r bg-muted/20" />
              const d = Number(cell.date.slice(8))
              const agg = data?.days?.[cell.date]
              const cellItems = itemsByDate[cell.date] ?? []
              const isToday = cell.date === today
              const isSelected = cell.date === selected
              const isPast = cell.date < today
              const isFuture = cell.date > today
              const hasReview = data?.reviews?.some((r) => r.date === cell.date)
              const missed = agg && isPast && agg.total - agg.done - agg.skipped > 0
              const allDone = agg && agg.total > 0 && agg.done + agg.skipped === agg.total

              // Build Google Calendar-style chips: plan items + studied topics not already listed
              type CalChip = { key: string; label: string; cls: string }
              const chips: CalChip[] = cellItems.map((it) => {
                const st = it.status === 'PENDING' && isPast ? 'MISSED' : it.status
                const isDone = st === 'DONE'
                const isRevision = it.kind === 'REVISION'
                const isUnplanned = it.kind === 'UNPLANNED'
                const prefix = isDone ? (isUnplanned ? '⚡ ' : '✓ ') : isRevision ? '↻ ' : st === 'MISSED' ? '! ' : ''
                const cls = isDone
                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
                  : st === 'MISSED'
                    ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30'
                    : st === 'SKIPPED'
                      ? 'bg-muted text-muted-foreground line-through border-border'
                      : isRevision
                        ? 'bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-500/30'
                        : 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30'
                return {
                  key: `item-${it.id}`,
                  label: `${prefix}${it.topic?.name ? `${it.topic.name}: ` : ''}${it.title}`,
                  cls,
                }
              })

              if (agg?.topicNames?.length) {
                for (const tn of agg.topicNames) {
                  const alreadyShown = cellItems.some(
                    (it) => it.topic?.name === tn || it.title.toLowerCase().includes(tn.toLowerCase())
                  )
                  if (!alreadyShown) {
                    chips.push({
                      key: `topic-${tn}`,
                      label: `📖 ${tn}`,
                      cls: 'bg-amber-500/10 text-amber-800 dark:text-amber-300 border-amber-500/25',
                    })
                  }
                }
              }

              const visibleChips = chips.slice(0, 3)
              const extraChips = chips.length - visibleChips.length

              return (
                <button
                  key={cell.date}
                  onClick={() => {
                    selectDate(cell.date!)
                    setDateModalOpen(true)
                  }}
                  className={`min-h-[96px] sm:min-h-[118px] border-b border-r p-1.5 text-left align-top transition-colors relative flex flex-col
                    ${isFuture ? 'bg-muted/10' : dayColor(cell.date)}
                    ${isSelected ? 'ring-2 ring-inset ring-violet-500 bg-violet-500/5' : 'hover:bg-muted/40'}
                    ${missed && !isSelected ? 'bg-rose-500/5' : ''}
                    ${allDone && !isSelected ? 'bg-emerald-500/10' : ''}`}
                >
                  <div className="flex items-center justify-between gap-1 w-full">
                    <span
                      className={`inline-flex h-[20px] min-w-[20px] items-center justify-center rounded-full px-1 text-[11px] font-bold
                        ${isToday ? 'bg-violet-600 text-white' : isPast ? 'text-muted-foreground' : 'text-foreground'}`}
                    >
                      {d}
                    </span>
                    <div className="flex items-center gap-1 min-w-0">
                      {agg && agg.studySec > 0 && (
                        <span className="inline-flex items-center gap-0.5 rounded bg-sky-500/15 px-1 py-0.5 text-[9px] font-semibold text-sky-700 dark:text-sky-300">
                          <Clock className="h-2.5 w-2.5" />
                          {fmtMin(agg.studySec)}
                        </span>
                      )}
                      {hasReview && <NotebookPen className="h-3 w-3 text-violet-500 shrink-0" />}
                    </div>
                  </div>
                  <div className="mt-1 space-y-0.5 w-full flex-1 overflow-hidden">
                    {visibleChips.map((chip) => (
                      <div
                        key={chip.key}
                        title={chip.label}
                        className={`truncate rounded px-1 py-0.5 text-[10px] leading-tight font-medium border ${chip.cls}`}
                      >
                        {chip.label}
                      </div>
                    ))}
                    {extraChips > 0 && (
                      <div className="text-[9px] font-semibold text-muted-foreground px-1">
                        +{extraChips} more
                      </div>
                    )}
                    {chips.length === 0 && agg && agg.total > 0 && (
                      <div className="flex items-center gap-1 text-[10px] font-medium px-0.5">
                        <span className={allDone ? 'text-emerald-600 dark:text-emerald-400' : missed ? 'text-rose-600 dark:text-rose-400' : 'text-muted-foreground'}>
                          {allDone ? <CheckCheck className="h-3 w-3 inline" /> : null}
                          {' '}{agg.done}/{agg.total} plan
                        </span>
                      </div>
                    )}
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* DAY PANEL */}
        <div className="space-y-4">
          {/* Selected day summary */}
          <div className="rounded-2xl border bg-card p-4">
            <div className="flex items-center justify-between mb-1 gap-2 flex-wrap">
              <h3 className="font-bold">{selectedDateLabel}</h3>
              <div className="flex items-center gap-1.5">
                {dayAgg && dayAgg.studySec > 0 && (
                  <Badge variant="secondary" className="bg-sky-100 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300">
                    <Clock className="h-3 w-3 mr-1" /> {fmtMin(dayAgg.studySec)} studied
                  </Badge>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  className="h-7 text-xs px-2 text-sky-700 dark:text-sky-300 border-sky-200 dark:border-sky-800 hover:bg-sky-50 dark:hover:bg-sky-950/40"
                  onClick={() => window.dispatchEvent(new Event('preppup-open-log-study'))}
                  title="Log external study time (ChatGPT, LeetCode, Docs, Video)"
                >
                  <Plus className="h-3 w-3 mr-1" />
                  Log Time
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-7 text-xs px-2 text-muted-foreground hover:text-foreground"
                  disabled={syncing}
                  onClick={syncActivity}
                  title="Auto-detect questions read and SQL problems solved into completed plan items"
                >
                  <Sparkles className={`h-3 w-3 mr-1 text-amber-500 ${syncing ? 'animate-spin' : ''}`} />
                  {syncing ? 'Syncing…' : 'Sync Activity'}
                </Button>
              </div>
            </div>
            {dayAgg && dayAgg.studySec === 0 && dayAgg.total === 0 && (
              <p className="text-xs text-muted-foreground">No activity recorded for this day.</p>
            )}
            {dayItems.length > 0 && (
              <div className="mt-2 flex items-center gap-2 text-xs flex-wrap">
                <span className="text-muted-foreground">Summary:</span>
                <Badge className="bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-0">
                  {dayAgg?.done ?? 0} completed
                </Badge>
                {dayItems.some((i) => i.kind === 'UNPLANNED') && (
                  <Badge className="bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-800 border">
                    ⚡ {dayItems.filter((i) => i.kind === 'UNPLANNED').length} unplanned extra
                  </Badge>
                )}
                {(dayAgg?.total ?? 0) - (dayAgg?.done ?? 0) - (dayAgg?.skipped ?? 0) > 0 && (
                  <Badge className={selectedIsPast ? 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border-0' : 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-0'}>
                    {(dayAgg?.total ?? 0) - (dayAgg?.done ?? 0) - (dayAgg?.skipped ?? 0)} {selectedIsPast ? 'missed' : 'pending'}
                  </Badge>
                )}
                {(dayAgg?.skipped ?? 0) > 0 && (
                  <Badge variant="outline">{dayAgg?.skipped} skipped</Badge>
                )}
              </div>
            )}
          </div>

          {/* Study Timeline */}
          <div className="rounded-2xl border bg-card p-4 space-y-2.5">
            <h3 className="font-bold text-sm flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-sky-500" /> Study Timeline (What &amp; When)
              </span>
              {daySessions.length > 0 && (
                <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                  {daySessions.length} {daySessions.length === 1 ? 'session' : 'sessions'}
                </Badge>
              )}
            </h3>
            {loading && daySessions.length === 0 ? (
              <p className="text-xs text-muted-foreground animate-pulse">Loading sessions…</p>
            ) : daySessions.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                No study sessions recorded on this date yet.
              </p>
            ) : (
              <ul className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                {daySessions.map((s) => (
                  <li
                    key={s.id}
                    className="flex items-center justify-between gap-2 rounded-xl border bg-muted/20 px-2.5 py-2 text-xs"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-mono text-[11px] font-semibold text-muted-foreground">
                          {fmtIstTime(s.startedAt)}
                          {s.endedAt ? ` – ${fmtIstTime(s.endedAt)}` : ''}
                        </span>
                        <Badge variant="outline" className="text-[10px] px-1.5 py-0 capitalize">
                          {s.source || 'study'}
                        </Badge>
                      </div>
                      <div className="mt-0.5 truncate">
                        {s.topic ? (
                          onGoToTopic ? (
                            <button
                              type="button"
                              onClick={() => onGoToTopic(s.topic!.id)}
                              className="font-medium text-foreground hover:underline inline-flex items-center gap-1.5 text-left"
                            >
                              <span
                                className="h-2 w-2 rounded-full shrink-0"
                                style={{ backgroundColor: s.topic.color || '#6366f1' }}
                              />
                              <span className="truncate">{s.topic.name}</span>
                            </button>
                          ) : (
                            <span className="font-medium inline-flex items-center gap-1.5">
                              <span
                                className="h-2 w-2 rounded-full shrink-0"
                                style={{ backgroundColor: s.topic.color || '#6366f1' }}
                              />
                              {s.topic.name}
                            </span>
                          )
                        ) : (
                          <span className="text-muted-foreground">General Study</span>
                        )}
                      </div>
                    </div>
                    <Badge
                      variant="secondary"
                      className="shrink-0 bg-sky-100 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 text-[11px] font-semibold"
                    >
                      {fmtMin(s.durationSec)}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Plan items */}
          <div className="rounded-2xl border bg-card p-4 space-y-3">
            <h3 className="font-bold text-sm flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Target className="h-4 w-4 text-violet-500" /> {selectedIsToday ? "Today's Plan & Activity" : 'Day Plan & Activity'}
              </span>
              {dayItems.filter((i) => i.kind === 'UNPLANNED').length > 0 && (
                <span className="text-[11px] font-medium text-amber-600 dark:text-amber-400">
                  {dayItems.filter((i) => i.kind === 'UNPLANNED').length} extra completed
                </span>
              )}
            </h3>

            {loading ? (
              <p className="text-xs text-muted-foreground animate-pulse">Loading…</p>
            ) : dayItems.length === 0 ? (
              <p className="text-xs text-muted-foreground">No plan items for this day. Add a goal below or start studying to auto-log activity.</p>
            ) : (
              <ul className="space-y-2">
                {dayItems.map((item) => {
                  const st = effStatus(item)
                  return (
                    <li key={item.id} className="rounded-xl border p-2.5 space-y-1.5">
                      <div className="flex items-start gap-2">
                        {st === 'DONE' ? (
                          <button onClick={() => setItemStatus(item, 'PENDING')} title="Mark pending" className="mt-0.5 shrink-0">
                            <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                          </button>
                        ) : st === 'SKIPPED' ? (
                          <button onClick={() => setItemStatus(item, 'PENDING')} title="Mark pending" className="mt-0.5 shrink-0">
                            <CircleDashed className="h-5 w-5 text-amber-500" />
                          </button>
                        ) : (
                          <button onClick={() => setItemStatus(item, 'DONE')} title="Mark done" className="mt-0.5 shrink-0">
                            <Circle className={`h-5 w-5 ${st === 'MISSED' ? 'text-rose-400' : 'text-muted-foreground'} hover:text-emerald-500 transition-colors`} />
                          </button>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className={`text-sm font-medium leading-snug break-words ${st === 'DONE' ? 'line-through text-muted-foreground' : ''}`}>
                            {item.title}
                          </p>
                          <div className="flex flex-wrap items-center gap-1.5 mt-1">
                            {item.kind === 'UNPLANNED' && (
                              <Badge className="bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800 text-[10px] font-semibold flex items-center gap-1">
                                <Sparkles className="h-3 w-3 text-amber-600 dark:text-amber-400" />
                                <span>Unplanned (Extra)</span>
                              </Badge>
                            )}
                            {item.kind === 'REVISION' && (
                              <Badge className="bg-violet-100 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300 border-0 text-[10px]">
                                <Repeat2 className="h-3 w-3 mr-0.5" /> Auto revision
                              </Badge>
                            )}
                            {item.topic && (
                              <button
                                onClick={() => onGoToTopic?.(item.topic!.id)}
                                className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-muted hover:bg-muted/70"
                                style={{ color: 'inherit' }}
                              >
                                {item.topic.name}
                              </button>
                            )}
                            {item.targetCount > 0 && (
                              <span className="text-[10px] text-muted-foreground">
                                {item.doneCount}/{item.targetCount} Q
                                {item.targetCount > item.doneCount && st !== 'DONE' && (
                                  <>
                                    <button className="ml-1 underline" onClick={() => setItemDoneCount(item, Math.min(item.targetCount, item.doneCount + 1))}>+1</button>
                                    {item.doneCount > 0 && (
                                      <button className="ml-1 underline" onClick={() => setItemDoneCount(item, item.doneCount - 1)}>-1</button>
                                    )}
                                  </>
                                )}
                              </span>
                            )}
                            {st === 'MISSED' && (
                              <Badge className="bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border-0 text-[10px]">Missed</Badge>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          {item.status !== 'SKIPPED' && item.status !== 'DONE' && (
                            <button
                              onClick={() => setItemStatus(item, 'SKIPPED')}
                              title="Skip (not doing today)"
                              className="p-1 rounded-md hover:bg-muted text-muted-foreground"
                            >
                              <Sunset className="h-3.5 w-3.5" />
                            </button>
                          )}
                          <button
                            onClick={() => deleteItem(item.id)}
                            title="Delete"
                            className="p-1 rounded-md hover:bg-rose-50 dark:hover:bg-rose-950/40 text-muted-foreground hover:text-rose-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}

            {/* ADD FORM */}
            <div className="rounded-xl border border-dashed p-2.5 space-y-2 bg-muted/20">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-muted-foreground">
                <Plus className="h-3.5 w-3.5" /> Add a goal for {selected}
              </div>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && !saving && addItem()}
                placeholder="e.g. Revise 10 questions on Spring Security"
                className="h-8 text-sm"
              />
              <div className="flex gap-2">
                <Select value={topicId} onValueChange={setTopicId}>
                  <SelectTrigger className="h-8 text-xs flex-1">
                    <SelectValue placeholder="Topic (optional)" />
                  </SelectTrigger>
                  <SelectContent className="max-h-64">
                    <SelectItem value="none">No topic</SelectItem>
                    {topics.map((t) => (
                      <SelectItem key={t.id} value={String(t.id)}>
                        {t.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Input
                  type="number"
                  min={0}
                  value={targetCount}
                  onChange={(e) => setTargetCount(e.target.value)}
                  placeholder="Target Q"
                  className="h-8 text-xs w-24"
                />
                <Button size="sm" className="h-8" disabled={saving} onClick={addItem}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* END-OF-DAY REVIEW */}
          <div className="rounded-2xl border bg-card p-4 space-y-3">
            <h3 className="font-bold text-sm flex items-center gap-1.5">
              <Sun className="h-4 w-4 text-amber-500" /> End-of-day review
              {dayReview && <span className="text-[10px] font-normal text-muted-foreground">(saved)</span>}
            </h3>
            <p className="text-[11px] text-muted-foreground">
              {selectedIsToday ? 'End of day — reflect on your progress, wins, and next goals.' : 'Review for this day.'}
            </p>
            <div className="flex gap-1.5">
              {MOODS.map((m) => (
                <button
                  key={m.key}
                  onClick={() => setReview((r) => ({ ...r, mood: r.mood === m.key ? '' : m.key }))}
                  className={`flex-1 rounded-lg border px-2 py-1.5 text-[11px] font-semibold transition-colors ${
                    review.mood === m.key ? m.cls : 'border-border text-muted-foreground hover:bg-muted/60'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
            <Textarea
              value={review.win}
              onChange={(e) => setReview((r) => ({ ...r, win: e.target.value }))}
              placeholder="What went well today? (wins & accomplishments)"
              className="min-h-[54px] text-xs"
            />
            <Textarea
              value={review.miss}
              onChange={(e) => setReview((r) => ({ ...r, miss: e.target.value }))}
              placeholder="What was missed or deferred? (misses)"
              className="min-h-[54px] text-xs"
            />
            <Textarea
              value={review.tomorrowNote}
              onChange={(e) => setReview((r) => ({ ...r, tomorrowNote: e.target.value }))}
              placeholder="What are your goals for tomorrow?"
              className="min-h-[54px] text-xs"
            />
            <Button size="sm" className="w-full" disabled={saving} onClick={saveReview}>
              <Sparkles className="h-4 w-4 mr-1" /> Save review
            </Button>
            {dayItems.filter((i) => i.kind === 'UNPLANNED').length > 0 && (
              <div className="rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 p-2.5">
                <p className="text-[11px] font-semibold text-amber-800 dark:text-amber-300 flex items-center gap-1">
                  <Sparkles className="h-3.5 w-3.5 text-amber-600" /> Extra / Unplanned Study Accomplished:
                </p>
                <ul className="mt-1 space-y-0.5">
                  {dayItems.filter((i) => i.kind === 'UNPLANNED').map((i) => (
                    <li key={i.id} className="text-[11px] text-amber-700 dark:text-amber-300 flex items-center gap-1">
                      <CheckCircle2 className="h-3 w-3 text-emerald-500 shrink-0" />
                      <span>{i.title}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {dayItems.filter((i) => effStatus(i) === 'MISSED').length > 0 && (
              <div className="rounded-lg bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 p-2.5">
                <p className="text-[11px] font-semibold text-rose-700 dark:text-rose-300 flex items-center gap-1">
                  <XCircle className="h-3.5 w-3.5" /> Unfinished goals:
                </p>
                <ul className="mt-1 space-y-0.5">
                  {dayItems.filter((i) => effStatus(i) === 'MISSED').map((i) => (
                    <li key={i.id} className="text-[11px] text-rose-600 dark:text-rose-400">• {i.title}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* DATE DETAIL POPUP (COMPLETED VS NOT COMPLETED) */}
      <Dialog open={dateModalOpen} onOpenChange={setDateModalOpen}>
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex flex-wrap items-center justify-between gap-2 pr-6">
              <span className="flex items-center gap-2">
                <CalendarDays className="h-4 w-4 text-violet-500" />
                {selectedDateLabel}
              </span>
              {dayAgg && dayAgg.studySec > 0 && (
                <Badge variant="secondary" className="text-xs font-mono">
                  <Clock className="h-3 w-3 mr-1 text-sky-500" />
                  {fmtMin(dayAgg.studySec)} studied
                </Badge>
              )}
            </DialogTitle>
          </DialogHeader>

          {(() => {
            const doneTasks = dayItems.filter((it) => effStatus(it) === 'DONE')
            const pendingOrMissed = dayItems.filter((it) => effStatus(it) !== 'DONE')
            const modalReview = data?.reviews?.find((r) => r.date === selected)

            let habitDoneList: string[] = []
            let habitMissedList: string[] = []
            if (typeof window !== 'undefined') {
              try {
                const raw = localStorage.getItem('prepup_habit_rhythm_v1')
                if (raw) {
                  const parsed = JSON.parse(raw) as HabitRhythmState
                  const dayHabits = (parsed.habits ?? []).filter((h) => h.cycle === 'day')
                  const counts =
                    parsed.logs?.day?.periodKey === selected
                      ? parsed.logs.day.counts
                      : parsed.dayHistory?.[selected] ?? null
                  if (counts) {
                    habitDoneList = dayHabits.filter((h) => (counts[h.id] ?? 0) >= h.target).map((h) => h.title)
                    habitMissedList = dayHabits.filter((h) => (counts[h.id] ?? 0) < h.target).map((h) => h.title)
                  }
                }
              } catch {
                /* ignore */
              }
            }

            return (
              <div className="space-y-4 text-sm">
                {/* Summary Pills */}
                <div className="flex flex-wrap gap-2 text-xs">
                  <Badge className="bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border-0">
                    ✓ {doneTasks.length} Completed
                  </Badge>
                  <Badge className="bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300 border-0">
                    ○ {pendingOrMissed.length} Not Completed
                  </Badge>
                  {dayAgg?.topicNames && dayAgg.topicNames.length > 0 && (
                    <Badge variant="outline">
                      📖 {dayAgg.topicNames.length} Topic(s) Studied
                    </Badge>
                  )}
                </div>

                {/* Completed Study Tasks */}
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold uppercase tracking-wide text-emerald-600 dark:text-emerald-400">
                    Completed Tasks ({doneTasks.length})
                  </p>
                  {doneTasks.length === 0 ? (
                    <p className="text-xs text-muted-foreground rounded-lg border border-dashed p-2.5">
                      No planner tasks marked completed on this date.
                    </p>
                  ) : (
                    <div className="space-y-1.5">
                      {doneTasks.map((it) => (
                        <div
                          key={it.id}
                          className="flex items-center justify-between gap-2 rounded-lg border border-emerald-500/30 bg-emerald-50/50 dark:bg-emerald-950/20 px-3 py-2 text-xs"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                            <span className="truncate font-medium">
                              {it.topic ? `${it.topic.name}: ` : ''}
                              {it.title}
                            </span>
                          </div>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-6 px-2 text-[11px]"
                            onClick={() => setItemStatus(it, 'PENDING')}
                          >
                            Reopen
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Not Completed / Pending / Missed */}
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold uppercase tracking-wide text-rose-600 dark:text-rose-400">
                    Not Completed / Pending ({pendingOrMissed.length})
                  </p>
                  {pendingOrMissed.length === 0 ? (
                    <p className="text-xs text-muted-foreground rounded-lg border border-dashed p-2.5">
                      Nothing pending on this date.
                    </p>
                  ) : (
                    <div className="space-y-1.5">
                      {pendingOrMissed.map((it) => {
                        const st = effStatus(it)
                        return (
                          <div
                            key={it.id}
                            className="flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              {st === 'MISSED' ? (
                                <XCircle className="h-4 w-4 text-rose-500 shrink-0" />
                              ) : (
                                <Circle className="h-4 w-4 text-sky-500 shrink-0" />
                              )}
                              <span className="truncate">
                                {it.topic ? `${it.topic.name}: ` : ''}
                                {it.title}
                              </span>
                              <Badge variant="outline" className="text-[10px] shrink-0">
                                {st}
                              </Badge>
                            </div>
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-6 px-2 text-[11px] text-emerald-600 hover:text-emerald-700"
                              onClick={() => setItemStatus(it, 'DONE')}
                            >
                              Mark Done
                            </Button>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>

                {/* Daily Habits Snapshot */}
                {(habitDoneList.length > 0 || habitMissedList.length > 0) && (
                  <div className="space-y-1.5 pt-2 border-t">
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      Daily Habits ({habitDoneList.length}/{habitDoneList.length + habitMissedList.length})
                    </p>
                    <div className="grid sm:grid-cols-2 gap-1.5 text-xs">
                      {habitDoneList.map((title) => (
                        <div key={`hd-${title}`} className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-300">
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate">{title}</span>
                        </div>
                      ))}
                      {habitMissedList.map((title) => (
                        <div key={`hm-${title}`} className="flex items-center gap-1.5 text-muted-foreground">
                          <Circle className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate">{title}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Topics Studied */}
                {dayAgg?.topicNames && dayAgg.topicNames.length > 0 && (
                  <div className="space-y-1.5 pt-2 border-t">
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      Topics Studied
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {dayAgg.topicNames.map((tn) => (
                        <Badge key={tn} variant="secondary" className="text-[11px]">
                          📖 {tn}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {/* Day Review */}
                {modalReview && (modalReview.win || modalReview.miss) && (
                  <div className="rounded-lg border bg-muted/30 p-3 space-y-1 text-xs">
                    {modalReview.win && (
                      <p>
                        <span className="font-semibold text-emerald-600">Win:</span> {modalReview.win}
                      </p>
                    )}
                    {modalReview.miss && (
                      <p>
                        <span className="font-semibold text-rose-600">Missed:</span> {modalReview.miss}
                      </p>
                    )}
                  </div>
                )}
              </div>
            )
          })()}
        </DialogContent>
      </Dialog>
    </div>
  )
}
