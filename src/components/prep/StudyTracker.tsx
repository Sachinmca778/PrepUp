'use client'

import { useEffect, useRef } from 'react'
import type { StudyContextDetail } from '@/components/prep/study-context'

const EVENT = 'preppup-study-context'
const LOCK_KEY = 'prepup_tracker_lock'
const STOPWATCH_ACTIVE_KEY = 'prepup_stopwatch_active'
const LOCK_TTL_MS = 5000
const TICK_MS = 1000
const IDLE_TIMEOUT_MS = 90_000 // pause counting if no user interaction for 90s
const FLUSH_EVERY_SEC = 30 // flush once at least 30 active seconds are pending
const MIN_FLUSH_SEC = 2 // don't lose short bursts when switching tabs
const MAX_PENDING_SEC = 120 // hard cap per heartbeat
const MAX_TICK_DELTA_SEC = 3 // if browser slept/throttled >3s, only credit 1s max

type Segment = {
  sid: string
  source: string
  topicId: number | null
  pendingSec: number
}

function newSid() {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  return `s-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

/**
 * Tracks strictly ACTIVE study time:
 * 1. Tab must be visible (`visibilityState === 'visible'`)
 * 2. User must have interacted within the last 90s (prevents AFK / idle inflation)
 * 3. Only ONE browser tab holds the active tracker lock at a time (prevents 2x/3x counting)
 * 4. Laptop sleep / Chrome timer-throttle jumps (>3s delta) never inflate time
 */
export default function StudyTracker({ source }: { source: string }) {
  const tabIdRef = useRef<string>(newSid())
  const segRef = useRef<Segment>({
    sid: newSid(),
    source,
    topicId: null,
    pendingSec: 0,
  })
  const lastTickRef = useRef<number>(Date.now())
  const lastActivityRef = useRef<number>(Date.now())
  const hiddenAtRef = useRef<number | null>(null)
  const sourceRef = useRef(source)

  // --- cross-tab single-active-leader lock ---
  const claimLock = (force = false): boolean => {
    if (typeof window === 'undefined') return true
    try {
      const now = Date.now()
      const raw = localStorage.getItem(LOCK_KEY)
      if (raw && !force) {
        const parsed = JSON.parse(raw) as { tabId?: string; ts?: number }
        if (parsed.tabId && parsed.tabId !== tabIdRef.current && parsed.ts && now - parsed.ts < LOCK_TTL_MS) {
          return false
        }
      }
      localStorage.setItem(LOCK_KEY, JSON.stringify({ tabId: tabIdRef.current, ts: now }))
      return true
    } catch {
      return true
    }
  }

  const releaseLock = () => {
    if (typeof window === 'undefined') return
    try {
      const raw = localStorage.getItem(LOCK_KEY)
      if (!raw) return
      const parsed = JSON.parse(raw) as { tabId?: string }
      if (parsed.tabId === tabIdRef.current) {
        localStorage.removeItem(LOCK_KEY)
      }
    } catch {
      /* ignore */
    }
  }

  // --- heartbeat sender ---
  const send = (payload: Segment, addSec: number, beacon = false) => {
    const body = JSON.stringify({
      sid: payload.sid,
      source: payload.source,
      topicId: payload.topicId,
      addSec,
    })
    if (beacon && typeof navigator !== 'undefined' && navigator.sendBeacon) {
      try {
        navigator.sendBeacon('/api/study', new Blob([body], { type: 'application/json' }))
        return
      } catch {
        /* fall through to fetch */
      }
    }
    void fetch('/api/study', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      keepalive: true,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { addedSec?: number; skipped?: boolean } | null) => {
        if (!data) return
        const accepted = data.skipped ? 0 : (data.addedSec ?? addSec)
        window.dispatchEvent(
          new CustomEvent('preppup-study-synced', {
            detail: { requestedSec: addSec, addedSec: accepted },
          })
        )
      })
      .catch(() => {
        /* silent */
      })
  }

  const flush = (beacon = false) => {
    const seg = segRef.current
    if (!seg) return
    const wholeSec = Math.floor(seg.pendingSec)
    if (wholeSec < MIN_FLUSH_SEC) return
    const amount = Math.min(wholeSec, MAX_PENDING_SEC)
    // Subtract synchronously before sending so concurrent/back-to-back flush() calls never double-send
    seg.pendingSec = Math.max(0, seg.pendingSec - amount)
    window.dispatchEvent(new CustomEvent('preppup-study-flushing', { detail: { amount } }))
    send(seg, amount, beacon)
  }

  // --- source prop change (tab switch inside app) → new segment ---
  useEffect(() => {
    if (sourceRef.current === source) return
    sourceRef.current = source
    lastActivityRef.current = Date.now()
    flush()
    const leftover = segRef.current.pendingSec
    segRef.current = {
      sid: newSid(),
      source,
      topicId: null,
      pendingSec: leftover,
    }
  }, [source])

  // --- main machinery (mounted once) ---
  useEffect(() => {
    let lastMouseMark = 0

    const markActivity = (forceLock = false) => {
      lastActivityRef.current = Date.now()
      if (document.visibilityState === 'visible') {
        claimLock(forceLock)
      }
    }

    const onMouseMove = () => {
      const now = Date.now()
      if (now - lastMouseMark > 1000) {
        lastMouseMark = now
        markActivity(false)
      }
    }

    const onFocus = () => {
      lastTickRef.current = Date.now()
      markActivity(true)
    }

    const onContext = (e: Event) => {
      const detail = (e as CustomEvent<StudyContextDetail>).detail ?? {}
      const cur = segRef.current
      const nextTopic = detail.topicId === undefined ? cur.topicId : detail.topicId ?? null
      const nextSource = detail.source ?? cur.source
      const changed = nextTopic !== cur.topicId || nextSource !== cur.source
      if (!changed) return
      markActivity(false)
      flush()
      const leftover = segRef.current.pendingSec
      segRef.current = {
        sid: newSid(),
        source: nextSource,
        topicId: nextTopic,
        pendingSec: leftover,
      }
    }

    const onVisibility = () => {
      const now = Date.now()
      lastTickRef.current = now
      if (document.visibilityState === 'visible') {
        markActivity(true)
        if (hiddenAtRef.current !== null) {
          const awaySec = Math.floor((now - hiddenAtRef.current) / 1000)
          hiddenAtRef.current = null
          const stopwatchActive = localStorage.getItem(STOPWATCH_ACTIVE_KEY) === '1'
          if (!stopwatchActive && awaySec >= 30 && awaySec <= 7200) {
            window.dispatchEvent(
              new CustomEvent('preppup-away-return', {
                detail: {
                  awaySec,
                  topicId: segRef.current.topicId,
                  source: segRef.current.source,
                },
              })
            )
          }
        }
      } else {
        hiddenAtRef.current = now
        flush()
        releaseLock()
      }
    }

    const onPageHide = () => {
      flush(true)
      releaseLock()
    }

    // Claim lock initially if visible
    if (document.visibilityState === 'visible') {
      claimLock(document.hasFocus())
    }

    const timer = window.setInterval(() => {
      const now = Date.now()
      const rawDelta = (now - lastTickRef.current) / 1000
      lastTickRef.current = now

      if (document.visibilityState !== 'visible') return

      // Pause auto-tracking while the manual StudyStopwatch is running to avoid double-counting
      if (localStorage.getItem(STOPWATCH_ACTIVE_KEY) === '1') {
        return
      }

      // Pause automatically if user has been AFK / idle for > 90s
      const idleMs = now - lastActivityRef.current
      if (idleMs > IDLE_TIMEOUT_MS) {
        flush()
        return
      }

      // Only the single active tab holding the lock may count time
      if (!claimLock(false)) return

      // Guard against laptop sleep / background tab timer-throttle spikes
      const delta = rawDelta > MAX_TICK_DELTA_SEC ? 1 : Math.max(0, rawDelta)
      segRef.current.pendingSec += delta
      window.dispatchEvent(new CustomEvent('preppup-study-tick', { detail: { deltaSec: delta } }))

      if (segRef.current.pendingSec >= FLUSH_EVERY_SEC) {
        flush()
      }
    }, TICK_MS)

    const onInteraction = () => markActivity(true)
    const onStopwatchChange = (e: Event) => {
      const detail = (e as CustomEvent<{ isRunning?: boolean }>).detail
      if (detail?.isRunning) {
        flush()
      }
      lastTickRef.current = Date.now()
    }

    window.addEventListener(EVENT, onContext)
    window.addEventListener('preppup-stopwatch-change', onStopwatchChange)
    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('pagehide', onPageHide)
    window.addEventListener('focus', onFocus)
    window.addEventListener('pointerdown', onInteraction, { passive: true })
    window.addEventListener('keydown', onInteraction, { passive: true })
    window.addEventListener('wheel', onInteraction, { passive: true })
    window.addEventListener('scroll', onInteraction, { passive: true })
    window.addEventListener('touchstart', onInteraction, { passive: true })
    window.addEventListener('mousemove', onMouseMove, { passive: true })

    return () => {
      window.clearInterval(timer)
      window.removeEventListener(EVENT, onContext)
      window.removeEventListener('preppup-stopwatch-change', onStopwatchChange)
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('pagehide', onPageHide)
      window.removeEventListener('focus', onFocus)
      window.removeEventListener('pointerdown', onInteraction)
      window.removeEventListener('keydown', onInteraction)
      window.removeEventListener('wheel', onInteraction)
      window.removeEventListener('scroll', onInteraction)
      window.removeEventListener('touchstart', onInteraction)
      window.removeEventListener('mousemove', onMouseMove)
      flush(true)
      releaseLock()
    }
  }, [])

  return null
}
