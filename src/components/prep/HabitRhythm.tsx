'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Calendar,
  CalendarDays,
  CheckCircle2,
  Circle,
  Minus,
  Plus,
  RotateCcw,
  Sparkles,
  Sun,
  Trash2,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'

export type Cycle = 'day' | 'week' | 'month'

export type HabitDef = {
  id: string
  cycle: Cycle
  title: string
  tag: string
  target: number // 1 for standard checkbox, >1 e.g. 3 for "Do 3 workouts"
}

type CycleLog = {
  periodKey: string
  counts: Record<string, number>
  notes: Record<string, string>
}

export type HabitRhythmState = {
  habits: HabitDef[]
  logs: Record<Cycle, CycleLog>
  dayHistory?: Record<string, Record<string, number>>
}

const STORAGE_KEY = 'prepup_habit_rhythm_v1'

const DEFAULT_HABITS: HabitDef[] = [
  // DAY (9)
  { id: 'd1', cycle: 'day', title: 'Push one commit', tag: 'Dev', target: 1 },
  { id: 'd2', cycle: 'day', title: 'Walk 30 min', tag: 'Health', target: 1 },
  { id: 'd3', cycle: 'day', title: 'Call family for 10 min', tag: 'Family', target: 1 },
  { id: 'd4', cycle: 'day', title: 'Read 1 technical article', tag: 'Dev', target: 1 },
  { id: 'd5', cycle: 'day', title: 'Spend 60 min in deep work', tag: 'Focus', target: 1 },
  { id: 'd6', cycle: 'day', title: 'Learn 20 min outside your stack', tag: 'Growth', target: 1 },
  { id: 'd7', cycle: 'day', title: 'No phone for the first 30 mins', tag: 'Offline', target: 1 },
  { id: 'd8', cycle: 'day', title: 'Eat 1 meal without screens', tag: 'Offline', target: 1 },
  { id: 'd9', cycle: 'day', title: 'Sleep 7-8 hours', tag: 'Health', target: 1 },

  // WEEK (9)
  { id: 'w1', cycle: 'week', title: 'Ship 1 feature', tag: 'Dev', target: 1 },
  { id: 'w2', cycle: 'week', title: 'Do 3 workouts', tag: 'Health', target: 3 },
  { id: 'w3', cycle: 'week', title: 'Plan 1 family meal', tag: 'Family', target: 1 },
  { id: 'w4', cycle: 'week', title: 'Try 1 new AI tool', tag: 'Dev', target: 1 },
  { id: 'w5', cycle: 'week', title: 'Read 1 research paper', tag: 'Dev', target: 1 },
  { id: 'w6', cycle: 'week', title: 'Attend 1 community event', tag: 'Growth', target: 1 },
  { id: 'w7', cycle: 'week', title: 'Try 1 new activity', tag: 'Life', target: 1 },
  { id: 'w8', cycle: 'week', title: 'Meet 1 friend', tag: 'Life', target: 1 },
  { id: 'w9', cycle: 'week', title: 'Have 1 no-work evening', tag: 'Offline', target: 1 },

  // MONTH (9)
  { id: 'm1', cycle: 'month', title: 'Launch 1 personal project', tag: 'Dev', target: 1 },
  { id: 'm2', cycle: 'month', title: 'Take 1 day trip', tag: 'Life', target: 1 },
  { id: 'm3', cycle: 'month', title: 'Have 1 full offline day', tag: 'Offline', target: 1 },
  { id: 'm4', cycle: 'month', title: 'Learn 1 new skill', tag: 'Growth', target: 1 },
  { id: 'm5', cycle: 'month', title: 'Build 1 project with it', tag: 'Dev', target: 1 },
  { id: 'm6', cycle: 'month', title: 'Attend 1 meetup or hackathon', tag: 'Growth', target: 1 },
  { id: 'm7', cycle: 'month', title: 'Try 1 new restaurant', tag: 'Life', target: 1 },
  { id: 'm8', cycle: 'month', title: 'Take 1 full digital detox day', tag: 'Offline', target: 1 },
  { id: 'm9', cycle: 'month', title: "Do 1 thing you've been putting off", tag: 'Life', target: 1 },
]

function getPeriodKeys(now = new Date()): Record<Cycle, string> {
  const pad = (n: number) => String(n).padStart(2, '0')
  const y = now.getFullYear()
  const m = pad(now.getMonth() + 1)
  const d = pad(now.getDate())
  const dayKey = `${y}-${m}-${d}`
  const monthKey = `${y}-${m}`

  // ISO week key (Monday-based)
  const dt = new Date(Date.UTC(y, now.getMonth(), now.getDate()))
  const dayNum = dt.getUTCDay() || 7
  dt.setUTCDate(dt.getUTCDate() + 4 - dayNum)
  const yearStart = new Date(Date.UTC(dt.getUTCFullYear(), 0, 1))
  const weekNo = Math.ceil(((dt.getTime() - yearStart.getTime()) / 86400000 + 1) / 7)
  const weekKey = `${dt.getUTCFullYear()}-W${pad(weekNo)}`

  return { day: dayKey, week: weekKey, month: monthKey }
}

function normalizeState(raw?: Partial<HabitRhythmState> | null): HabitRhythmState {
  const keys = getPeriodKeys()
  const habits = Array.isArray(raw?.habits) && raw.habits.length > 0 ? raw.habits : DEFAULT_HABITS
  const normLog = (c: Cycle): CycleLog => {
    const existing = raw?.logs?.[c]
    if (existing && existing.periodKey === keys[c]) {
      return {
        periodKey: keys[c],
        counts: existing.counts ?? {},
        notes: existing.notes ?? {},
      }
    }
    return { periodKey: keys[c], counts: {}, notes: {} }
  }
  return {
    habits,
    logs: {
      day: normLog('day'),
      week: normLog('week'),
      month: normLog('month'),
    },
    dayHistory: raw?.dayHistory ?? {},
  }
}

function tagStyle(tag: string): string {
  switch (tag) {
    case 'Dev':
      return 'bg-sky-100 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300'
    case 'Health':
      return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
    case 'Family':
      return 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
    case 'Offline':
      return 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
    case 'Focus':
    case 'Growth':
      return 'bg-violet-100 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300'
    default:
      return 'bg-muted text-muted-foreground'
  }
}

export default function HabitRhythm() {
  const [cycle, setCycle] = useState<Cycle>('day')
  const [state, setState] = useState<HabitRhythmState>(() => normalizeState(null))
  const [newTitle, setNewTitle] = useState('')
  const [newTag, setNewTag] = useState('Dev')
  const [newTarget, setNewTarget] = useState('1')
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null)
  const syncTimerRef = useRef<number | null>(null)

  // Hydrate from localStorage first, then server (/api/settings)
  useEffect(() => {
    const id = window.setTimeout(() => {
      try {
        const local = localStorage.getItem(STORAGE_KEY)
        if (local) {
          setState(normalizeState(JSON.parse(local)))
        }
      } catch {
        /* ignore */
      }
      fetch('/api/settings')
        .then((r) => (r.ok ? r.json() : null))
        .then((d: { habitRhythm?: Partial<HabitRhythmState> | null } | null) => {
          if (d?.habitRhythm) {
            const norm = normalizeState(d.habitRhythm)
            setState(norm)
            try {
              localStorage.setItem(STORAGE_KEY, JSON.stringify(norm))
            } catch {
              /* ignore */
            }
          }
        })
        .catch(() => {
          /* ignore */
        })
    }, 0)
    return () => window.clearTimeout(id)
  }, [])

  const persist = useCallback((next: HabitRhythmState) => {
    setState(next)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    } catch {
      /* ignore */
    }
    if (syncTimerRef.current) window.clearTimeout(syncTimerRef.current)
    syncTimerRef.current = window.setTimeout(() => {
      void fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ habitRhythm: next }),
      }).catch(() => {
        /* silent */
      })
    }, 350)
  }, [])

  const cycleStats = useMemo(() => {
    const calc = (c: Cycle) => {
      const list = state.habits.filter((h) => h.cycle === c)
      const log = state.logs[c]
      const done = list.filter((h) => (log.counts[h.id] ?? 0) >= h.target).length
      return { done, total: list.length }
    }
    return {
      day: calc('day'),
      week: calc('week'),
      month: calc('month'),
    }
  }, [state])

  const activeHabits = useMemo(
    () => state.habits.filter((h) => h.cycle === cycle),
    [state.habits, cycle]
  )
  const activeLog = state.logs[cycle]

  const toggleOrStep = (h: HabitDef, delta?: number) => {
    const cur = activeLog.counts[h.id] ?? 0
    let nextVal: number
    if (delta !== undefined) {
      nextVal = Math.max(0, Math.min(h.target, cur + delta))
    } else {
      nextVal = cur >= h.target ? 0 : h.target
    }
    const nextCounts = { ...activeLog.counts, [h.id]: nextVal }
    const nextHistory = { ...(state.dayHistory ?? {}) }
    if (cycle === 'day') {
      nextHistory[activeLog.periodKey] = nextCounts
      // Keep at most 45 recent daily snapshots
      const keys = Object.keys(nextHistory).sort()
      while (keys.length > 45) {
        const oldest = keys.shift()
        if (oldest) delete nextHistory[oldest]
      }
    }
    persist({
      ...state,
      logs: {
        ...state.logs,
        [cycle]: {
          ...activeLog,
          counts: nextCounts,
        },
      },
      dayHistory: nextHistory,
    })
  }

  const updateNote = (id: string, text: string) => {
    persist({
      ...state,
      logs: {
        ...state.logs,
        [cycle]: {
          ...activeLog,
          notes: { ...activeLog.notes, [id]: text },
        },
      },
    })
  }

  const addHabit = () => {
    const title = newTitle.trim()
    if (!title) return
    const target = Math.max(1, Math.min(30, Number(newTarget) || 1))
    const nextHabit: HabitDef = {
      id: `custom-${Date.now()}`,
      cycle,
      title,
      tag: newTag,
      target,
    }
    persist({
      ...state,
      habits: [...state.habits, nextHabit],
    })
    setNewTitle('')
    setNewTarget('1')
  }

  const deleteHabit = (id: string) => {
    persist({
      ...state,
      habits: state.habits.filter((h) => h.id !== id),
    })
  }

  const resetDefaults = () => {
    persist(normalizeState({ habits: DEFAULT_HABITS, logs: state.logs }))
  }

  return (
    <div className="rounded-xl border bg-card p-4 sm:p-5 space-y-4">
      {/* Header & Summary */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-bold text-base flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-emerald-500" />
            Life &amp; Dev Rhythm (Auto-Reset Tracker)
          </h3>
          <p className="text-xs text-muted-foreground">
            Day resets at midnight · Week resets Monday · Month resets on the 1st (synced to your account)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <Badge variant="secondary" className="font-mono">
            Day {cycleStats.day.done}/{cycleStats.day.total}
          </Badge>
          <Badge variant="secondary" className="font-mono">
            Week {cycleStats.week.done}/{cycleStats.week.total}
          </Badge>
          <Badge variant="secondary" className="font-mono">
            Month {cycleStats.month.done}/{cycleStats.month.total}
          </Badge>
          <Button
            size="sm"
            variant="ghost"
            onClick={resetDefaults}
            title="Restore default habits"
            className="h-7 px-2"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {/* Cycle Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { id: 'day', label: 'Today (Day)', icon: Sun },
            { id: 'week', label: 'This Week', icon: CalendarDays },
            { id: 'month', label: 'This Month', icon: Calendar },
          ] as const
        ).map((t) => {
          const Icon = t.icon
          const st = cycleStats[t.id]
          const active = cycle === t.id
          return (
            <Button
              key={t.id}
              type="button"
              size="sm"
              variant={active ? 'default' : 'outline'}
              onClick={() => setCycle(t.id)}
              className="gap-1.5 h-8 text-xs"
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
              <span className="opacity-75 font-mono">
                ({st.done}/{st.total})
              </span>
            </Button>
          )
        })}
      </div>

      {/* Progress Bar */}
      {(() => {
        const st = cycleStats[cycle]
        const pct = st.total > 0 ? Math.round((st.done / st.total) * 100) : 0
        return (
          <div className="space-y-1">
            <div className="flex justify-between text-[11px] text-muted-foreground">
              <span>Period: {activeLog.periodKey}</span>
              <span className="font-semibold text-foreground">{pct}% complete</span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        )
      })()}

      {/* Habit List */}
      <div className="grid gap-2 sm:grid-cols-2">
        {activeHabits.map((h) => {
          const count = activeLog.counts[h.id] ?? 0
          const isDone = count >= h.target
          const note = activeLog.notes[h.id] ?? ''
          return (
            <div
              key={h.id}
              className={`rounded-lg border p-3 transition-colors space-y-2 ${
                isDone ? 'border-emerald-500/40 bg-emerald-50/40 dark:bg-emerald-950/20' : 'bg-background'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <button
                  type="button"
                  onClick={() => toggleOrStep(h)}
                  className="flex items-start gap-2.5 text-left flex-1 min-w-0"
                >
                  {isDone ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                  ) : (
                    <Circle className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
                  )}
                  <span className={`text-xs sm:text-sm font-medium ${isDone ? 'line-through text-muted-foreground' : ''}`}>
                    {h.title}
                  </span>
                </button>

                <div className="flex items-center gap-1 shrink-0">
                  <Badge className={`text-[10px] border-0 ${tagStyle(h.tag)}`}>{h.tag}</Badge>
                  {h.target > 1 && (
                    <div className="inline-flex items-center gap-0.5 rounded border px-1 py-0.5 text-[11px] font-mono">
                      <button
                        type="button"
                        onClick={() => toggleOrStep(h, -1)}
                        className="hover:text-foreground text-muted-foreground px-0.5"
                        aria-label="Decrement"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span>
                        {count}/{h.target}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleOrStep(h, 1)}
                        className="hover:text-foreground text-muted-foreground px-0.5"
                        aria-label="Increment"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => setEditingNoteId(editingNoteId === h.id ? null : h.id)}
                    className="text-[10px] text-muted-foreground hover:text-foreground px-1"
                    title="Add/edit note"
                  >
                    {note ? '📝' : '+note'}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteHabit(h.id)}
                    className="text-muted-foreground hover:text-rose-500 p-0.5"
                    aria-label="Remove habit"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {(editingNoteId === h.id || note) && (
                <Input
                  value={note}
                  onChange={(e) => updateNote(h.id, e.target.value)}
                  placeholder="Optional log note (e.g. article link, workout, AI tool)..."
                  className="h-7 text-xs bg-background"
                />
              )}
            </div>
          )
        })}
      </div>

      {/* Add Custom Habit */}
      <div className="flex flex-wrap items-center gap-2 pt-1 border-t">
        <Input
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') addHabit()
          }}
          placeholder={`Add custom ${cycle} habit...`}
          className="h-8 text-xs flex-1 min-w-[180px]"
        />
        <select
          value={newTag}
          onChange={(e) => setNewTag(e.target.value)}
          className="h-8 rounded-md border bg-background px-2 text-xs"
        >
          {['Dev', 'Health', 'Family', 'Focus', 'Growth', 'Offline', 'Life'].map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
        <Input
          type="number"
          min={1}
          max={30}
          value={newTarget}
          onChange={(e) => setNewTarget(e.target.value)}
          className="h-8 text-xs w-16"
          title="Target count per cycle"
        />
        <Button type="button" size="sm" onClick={addHabit} className="h-8 text-xs gap-1">
          <Plus className="h-3.5 w-3.5" />
          Add
        </Button>
      </div>
    </div>
  )
}
