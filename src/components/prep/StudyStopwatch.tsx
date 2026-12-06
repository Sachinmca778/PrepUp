'use client'

import { useEffect, useRef, useState } from 'react'
import { Check, Flag, Pause, Play, RotateCcw, Timer, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useToast } from '@/hooks/use-toast'
import type { Topic } from '@/components/prep/types'

const STORAGE_KEY = 'prepup_stopwatch_v1'
const ACTIVE_FLAG_KEY = 'prepup_stopwatch_active'

const STOPWATCH_SOURCES = [
  { key: 'dsa', label: 'DSA Practice' },
  { key: 'leetcode', label: 'LeetCode' },
  { key: 'chatgpt', label: 'ChatGPT' },
  { key: 'docs', label: 'Docs' },
  { key: 'video', label: 'Video' },
  { key: 'book', label: 'Book' },
  { key: 'external', label: 'Self Study' },
] as const

type LapItem = {
  id: number
  totalSec: number
  splitSec: number
}

type StopwatchState = {
  isRunning: boolean
  startedAt: number | null
  accumulatedSec: number
  source: string
  topicId: string
  laps: LapItem[]
}

const DEFAULT_STATE: StopwatchState = {
  isRunning: false,
  startedAt: null,
  accumulatedSec: 0,
  source: 'dsa',
  topicId: 'none',
  laps: [],
}

function loadInitialState(): StopwatchState {
  if (typeof window === 'undefined') return DEFAULT_STATE
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_STATE
    const parsed = JSON.parse(raw) as Partial<StopwatchState>
    return {
      isRunning: Boolean(parsed.isRunning && parsed.startedAt),
      startedAt: typeof parsed.startedAt === 'number' ? parsed.startedAt : null,
      accumulatedSec: typeof parsed.accumulatedSec === 'number' ? Math.max(0, parsed.accumulatedSec) : 0,
      source: typeof parsed.source === 'string' ? parsed.source : 'dsa',
      topicId: typeof parsed.topicId === 'string' ? parsed.topicId : 'none',
      laps: Array.isArray(parsed.laps) ? parsed.laps : [],
    }
  } catch {
    return DEFAULT_STATE
  }
}

function computeElapsedSec(s: StopwatchState, now = Date.now()): number {
  if (!s.isRunning || !s.startedAt) return Math.max(0, s.accumulatedSec)
  return Math.max(0, s.accumulatedSec + (now - s.startedAt) / 1000)
}

function fmtClock(totalSec: number): string {
  const s = Math.max(0, Math.floor(totalSec))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const rem = s % 60
  const pad = (n: number) => String(n).padStart(2, '0')
  return h > 0 ? `${h}:${pad(m)}:${pad(rem)}` : `${pad(m)}:${pad(rem)}`
}

function fmtDurationLabel(totalSec: number): string {
  const s = Math.max(0, Math.floor(totalSec))
  if (s < 60) return `${s}s`
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const rem = s % 60
  if (h > 0) return rem > 0 ? `${h}h ${m}m ${rem}s` : m > 0 ? `${h}h ${m}m` : `${h}h`
  return rem > 0 ? `${m}m ${rem}s` : `${m}m`
}

export default function StudyStopwatch({
  topics,
  onLogged,
}: {
  topics: Topic[]
  onLogged: () => void
}) {
  const [state, setState] = useState<StopwatchState>(DEFAULT_STATE)
  const [hydrated, setHydrated] = useState(false)
  const [now, setNow] = useState(() => Date.now())
  const [open, setOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const baseTitleRef = useRef<string>('PrepUp')
  const { toast } = useToast()

  // Hydrate from localStorage on mount (deferred to microtask to avoid synchronous setState-in-effect)
  useEffect(() => {
    if (typeof document !== 'undefined' && document.title) {
      baseTitleRef.current = document.title
    }
    const id = window.setTimeout(() => {
      const initial = loadInitialState()
      setState(initial)
      setNow(Date.now())
      setHydrated(true)
    }, 0)
    return () => window.clearTimeout(id)
  }, [])

  // Persist state and active flag to localStorage
  useEffect(() => {
    if (!hydrated || typeof window === 'undefined') return
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
      if (state.isRunning) {
        localStorage.setItem(ACTIVE_FLAG_KEY, '1')
      } else {
        localStorage.removeItem(ACTIVE_FLAG_KEY)
      }
      window.dispatchEvent(
        new CustomEvent('preppup-stopwatch-change', { detail: { isRunning: state.isRunning } })
      )
    } catch {
      /* ignore storage errors */
    }
  }, [state, hydrated])

  // Tick every 500ms while running for crisp UI updates
  useEffect(() => {
    if (!state.isRunning) return
    const id = window.setInterval(() => setNow(Date.now()), 500)
    return () => window.clearInterval(id)
  }, [state.isRunning])

  const elapsedSec = computeElapsedSec(state, now)

  // Sync browser tab title while stopwatch is running
  useEffect(() => {
    if (!hydrated || typeof document === 'undefined') return
    if (state.isRunning) {
      document.title = `⏱ ${fmtClock(elapsedSec)} · ${baseTitleRef.current}`
    } else {
      document.title = baseTitleRef.current
    }
    return () => {
      if (typeof document !== 'undefined') {
        document.title = baseTitleRef.current
      }
    }
  }, [hydrated, state.isRunning, Math.floor(elapsedSec)])

  // Close popover on outside click or Escape (unless a Select portal is open)
  useEffect(() => {
    if (!open) return
    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null
      if (!target) return
      if (containerRef.current?.contains(target)) return
      // Ignore clicks inside Radix Select portal
      if (target.closest('[data-radix-popper-content-wrapper]')) return
      setOpen(false)
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const handleStart = () => {
    const t = Date.now()
    setNow(t)
    setState((prev) => {
      if (prev.isRunning) return prev
      return { ...prev, isRunning: true, startedAt: t }
    })
  }

  const handlePause = () => {
    const t = Date.now()
    setNow(t)
    setState((prev) => {
      if (!prev.isRunning) return prev
      const total = computeElapsedSec(prev, t)
      return {
        ...prev,
        isRunning: false,
        startedAt: null,
        accumulatedSec: total,
      }
    })
  }

  const handleReset = () => {
    setState((prev) => ({
      ...prev,
      isRunning: false,
      startedAt: null,
      accumulatedSec: 0,
      laps: [],
    }))
  }

  const handleLap = () => {
    const t = Date.now()
    setNow(t)
    setState((prev) => {
      const total = Math.floor(computeElapsedSec(prev, t))
      if (total <= 0) return prev
      const prevTotal = prev.laps.length > 0 ? prev.laps[0].totalSec : 0
      const splitSec = Math.max(0, total - prevTotal)
      const nextLap: LapItem = {
        id: prev.laps.length + 1,
        totalSec: total,
        splitSec,
      }
      return {
        ...prev,
        laps: [nextLap, ...prev.laps],
      }
    })
  }

  const handleFinishAndLog = async () => {
    if (saving) return
    const t = Date.now()
    const totalSec = Math.floor(computeElapsedSec(state, t))
    if (totalSec < 10) {
      toast({
        title: 'Session too short',
        description: 'Run the stopwatch for at least 10 seconds before logging.',
        variant: 'destructive',
      })
      return
    }
    const clampedSec = Math.min(28800, totalSec) // cap at 8h per single session
    setSaving(true)
    try {
      const res = await fetch('/api/study', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          manual: true,
          addSec: clampedSec,
          source: state.source,
          topicId: state.topicId !== 'none' ? Number(state.topicId) : null,
        }),
      })
      if (!res.ok) throw new Error('Failed to log stopwatch session')
      const label = fmtDurationLabel(clampedSec)
      toast({
        title: `+${label} Stopwatch Session Logged`,
        description: `Saved under ${state.source.toUpperCase()} to today's study total.`,
      })
      handleReset()
      setOpen(false)
      onLogged()
      window.dispatchEvent(new Event('preppup-refresh'))
    } catch {
      toast({
        title: 'Failed to log session',
        description: 'Could not save stopwatch time. Your timer is still preserved.',
        variant: 'destructive',
      })
    } finally {
      setSaving(false)
    }
  }

  const hasTime = elapsedSec >= 1

  return (
    <div ref={containerRef} className="relative inline-flex items-center shrink-0">
      {/* Header Pill */}
      <div
        className={`inline-flex items-center rounded-full border text-xs transition-colors ${
          state.isRunning
            ? 'border-emerald-400/80 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200'
            : hasTime
              ? 'border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-200'
              : 'border-border bg-muted text-foreground hover:border-emerald-400'
        }`}
      >
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          title={
            state.isRunning
              ? 'Stopwatch running — click to view controls & log'
              : hasTime
                ? 'Stopwatch paused — click to resume or log'
                : 'Open study stopwatch'
          }
          className="inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-1 rounded-l-full"
        >
          {state.isRunning ? (
            <span className="relative flex h-2 w-2 shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
          ) : (
            <Timer className="h-3.5 w-3.5 shrink-0" />
          )}
          <span
            className={`font-mono font-semibold tabular-nums ${
              hasTime || state.isRunning ? 'inline' : 'hidden sm:inline'
            }`}
          >
            {hasTime || state.isRunning ? fmtClock(elapsedSec) : 'Timer'}
          </span>
        </button>

        <button
          type="button"
          onClick={state.isRunning ? handlePause : handleStart}
          title={state.isRunning ? 'Pause stopwatch' : 'Start stopwatch'}
          aria-label={state.isRunning ? 'Pause stopwatch' : 'Start stopwatch'}
          className={`inline-flex items-center justify-center px-1.5 py-1 rounded-r-full border-l transition-colors ${
            state.isRunning
              ? 'border-emerald-300 dark:border-emerald-800 hover:bg-emerald-200/70 dark:hover:bg-emerald-900/70'
              : hasTime
                ? 'border-amber-300 dark:border-amber-800 hover:bg-amber-200/70 dark:hover:bg-amber-900/70'
                : 'border-border hover:bg-background/60'
          }`}
        >
          {state.isRunning ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
        </button>
      </div>

      {/* Expandable Popover */}
      {open && (
        <div className="absolute right-0 top-full mt-2 w-80 max-w-[calc(100vw-1.5rem)] rounded-xl border bg-background text-foreground shadow-xl p-4 z-50 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 font-semibold text-sm">
              <Timer className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              Study Stopwatch
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-muted-foreground hover:text-foreground rounded-md p-0.5"
              aria-label="Close stopwatch panel"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Big Digital Display */}
          <div className="rounded-lg border bg-muted/40 py-3 px-4 text-center">
            <div className="font-mono text-3xl font-bold tracking-tight tabular-nums">
              {fmtClock(elapsedSec)}
            </div>
            <div className="text-[11px] text-muted-foreground mt-0.5">
              {state.isRunning
                ? 'Running in background (auto-tracker paused)'
                : hasTime
                  ? 'Paused — resume or log to today’s study'
                  : 'Press Start to time your study session'}
            </div>
          </div>

          {/* Primary Controls */}
          <div className="grid grid-cols-3 gap-2">
            <Button
              type="button"
              size="sm"
              variant={state.isRunning ? 'secondary' : 'default'}
              onClick={state.isRunning ? handlePause : handleStart}
              className="gap-1.5"
            >
              {state.isRunning ? (
                <>
                  <Pause className="h-3.5 w-3.5" />
                  Pause
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" />
                  {hasTime ? 'Resume' : 'Start'}
                </>
              )}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={handleLap}
              disabled={!hasTime}
              className="gap-1.5"
            >
              <Flag className="h-3.5 w-3.5" />
              Lap
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={handleReset}
              disabled={!hasTime && !state.isRunning}
              className="gap-1.5"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </Button>
          </div>

          {/* Source & Topic */}
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <Label className="text-[11px] text-muted-foreground">Source</Label>
              <Select
                value={state.source}
                onValueChange={(v) => setState((prev) => ({ ...prev, source: v }))}
              >
                <SelectTrigger className="h-8 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STOPWATCH_SOURCES.map((s) => (
                    <SelectItem key={s.key} value={s.key}>
                      {s.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1">
              <Label className="text-[11px] text-muted-foreground">Topic</Label>
              <Select
                value={state.topicId}
                onValueChange={(v) => setState((prev) => ({ ...prev, topicId: v }))}
              >
                <SelectTrigger className="h-8 text-xs">
                  <SelectValue placeholder="General" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">General</SelectItem>
                  {topics.map((t) => (
                    <SelectItem key={t.id} value={String(t.id)}>
                      {t.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Laps List */}
          {state.laps.length > 0 && (
            <div className="rounded-lg border bg-muted/20 max-h-28 overflow-y-auto divide-y text-xs">
              {state.laps.map((lap) => (
                <div key={lap.id} className="flex items-center justify-between px-2.5 py-1.5">
                  <span className="text-muted-foreground font-medium">Lap {lap.id}</span>
                  <span className="font-mono text-emerald-600 dark:text-emerald-400">
                    +{fmtClock(lap.splitSec)}
                  </span>
                  <span className="font-mono font-semibold tabular-nums">
                    {fmtClock(lap.totalSec)}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Finish & Log */}
          <Button
            type="button"
            onClick={handleFinishAndLog}
            disabled={saving || elapsedSec < 10}
            className="w-full gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white"
            size="sm"
          >
            <Check className="h-3.5 w-3.5" />
            {saving
              ? 'Logging...'
              : elapsedSec >= 10
                ? `Finish & Log (+${fmtDurationLabel(elapsedSec)})`
                : 'Run ≥ 10s to log'}
          </Button>
        </div>
      )}
    </div>
  )
}
