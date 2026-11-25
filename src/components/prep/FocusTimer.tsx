'use client'

import { useEffect, useRef, useState } from 'react'
import { Play, Pause, RotateCcw, Timer, Coffee } from 'lucide-react'

const FOCUS_MIN = 25
const BREAK_MIN = 5

function beep() {
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    const ctx = new Ctx()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.frequency.value = 880
    gain.gain.setValueAtTime(0.15, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.2)
    osc.start()
    osc.stop(ctx.currentTime + 1.2)
  } catch {
    /* audio not available */
  }
}

interface TimerState {
  mode: 'focus' | 'break'
  secondsLeft: number
  running: boolean
  cycles: number
}

function loadState(): TimerState | null {
  try {
    const raw = sessionStorage.getItem('preppup-focus-timer')
    if (!raw) return null
    const s = JSON.parse(raw)
    if (typeof s.secondsLeft === 'number' && (s.mode === 'focus' || s.mode === 'break')) return s
    return null
  } catch {
    return null
  }
}

export default function FocusTimer({ compact = false }: { compact?: boolean }) {
  const [state, setState] = useState<{ mode: 'focus' | 'break'; secondsLeft: number; cycles: number }>(
    () => {
      const s = typeof window !== 'undefined' ? loadState() : null
      return {
        mode: s?.mode ?? 'focus',
        secondsLeft: typeof s?.secondsLeft === 'number' ? s.secondsLeft : FOCUS_MIN * 60,
        cycles: typeof s?.cycles === 'number' ? s.cycles : 0,
      }
    }
  )
  const [running, setRunning] = useState(false)
  const { mode, secondsLeft, cycles } = state
  const interval = useRef<ReturnType<typeof setInterval> | null>(null)

  // persist to external store (sessionStorage) so the timer survives phase switches
  useEffect(() => {
    try {
      sessionStorage.setItem(
        'preppup-focus-timer',
        JSON.stringify({ mode, secondsLeft, running: false, cycles })
      )
    } catch {
      /* no storage */
    }
  }, [mode, secondsLeft, cycles])

  useEffect(() => {
    if (!running) return
    interval.current = setInterval(() => {
      setState((st) => {
        if (st.secondsLeft <= 1) {
          beep()
          setRunning(false)
          if (st.mode === 'focus') return { ...st, secondsLeft: 0, cycles: st.cycles + 1 }
          return { ...st, secondsLeft: 0 }
        }
        return { ...st, secondsLeft: st.secondsLeft - 1 }
      })
    }, 1000)
    return () => {
      if (interval.current) clearInterval(interval.current)
    }
  }, [running])

  const switchMode = (m: 'focus' | 'break') => {
    setState({ mode: m, secondsLeft: (m === 'focus' ? FOCUS_MIN : BREAK_MIN) * 60, cycles })
    setRunning(false)
  }

  const reset = () => {
    setRunning(false)
    setState((st) => ({ ...st, secondsLeft: (st.mode === 'focus' ? FOCUS_MIN : BREAK_MIN) * 60 }))
  }

  const mm = Math.floor(secondsLeft / 60)
  const ss = secondsLeft % 60
  const done = secondsLeft === 0
  const pct = 1 - secondsLeft / ((mode === 'focus' ? FOCUS_MIN : BREAK_MIN) * 60)

  if (compact && !running && !done) return null

  return (
    <div
      className={`rounded-xl border ${
        mode === 'focus'
          ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/60 dark:bg-emerald-950/20'
          : 'border-sky-300 dark:border-sky-800 bg-sky-50/60 dark:bg-sky-950/20'
      } p-3`}
    >
      <div className="flex items-center gap-3">
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white ${
            mode === 'focus' ? 'bg-emerald-600' : 'bg-sky-600'
          }`}
        >
          {mode === 'focus' ? <Timer className="h-5 w-5" /> : <Coffee className="h-5 w-5" />}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold text-muted-foreground">
            {mode === 'focus' ? 'Focus timer' : 'Break time'} {cycles > 0 && `· ${cycles} done`}
          </p>
          <p className="text-2xl font-bold font-mono leading-tight tabular-nums">
            {String(mm).padStart(2, '0')}:{String(ss).padStart(2, '0')}
          </p>
          <div className="mt-1 h-1 rounded-full bg-muted overflow-hidden">
            <div
              className={`h-full transition-all duration-1000 ${mode === 'focus' ? 'bg-emerald-500' : 'bg-sky-500'}`}
              style={{ width: `${pct * 100}%` }}
            />
          </div>
        </div>
        <div className="flex flex-col gap-1.5 shrink-0">
          <button
            onClick={() => (done ? switchMode(mode) : setRunning(!running))}
            className={`inline-flex items-center justify-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold text-white ${
              mode === 'focus' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-sky-600 hover:bg-sky-700'
            }`}
          >
            {done ? (
              <RotateCcw className="h-3.5 w-3.5" />
            ) : running ? (
              <Pause className="h-3.5 w-3.5" />
            ) : (
              <Play className="h-3.5 w-3.5" />
            )}
            {done ? 'Restart' : running ? 'Pause' : 'Start'}
          </button>
          <div className="flex gap-1">
            <button
              onClick={() => switchMode(mode === 'focus' ? 'break' : 'focus')}
              className="flex-1 rounded-lg border px-2 py-1 text-[11px] text-muted-foreground hover:bg-muted"
              title={mode === 'focus' ? 'Switch to break' : 'Switch to focus'}
            >
              {mode === 'focus' ? 'Break' : 'Focus'}
            </button>
            <button
              onClick={reset}
              className="rounded-lg border px-2 py-1 text-muted-foreground hover:bg-muted"
              aria-label="Reset timer"
            >
              <RotateCcw className="h-3 w-3" />
            </button>
          </div>
        </div>
      </div>
      {done && (
        <p className="mt-2 text-center text-xs font-semibold text-emerald-700 dark:text-emerald-300">
          {mode === 'focus'
            ? 'Great focus! Take a 5-min break now.'
            : 'Break over — back to the cards!'}
        </p>
      )}
    </div>
  )
}
