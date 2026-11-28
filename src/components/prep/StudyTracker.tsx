'use client'

import { useEffect, useRef } from 'react'
import type { StudyContextDetail } from '@/components/prep/study-context'

const EVENT = 'preppup-study-context'
const TICK_MS = 1000
const FLUSH_EVERY_SEC = 30 // flush once at least 30 active seconds are pending
const MIN_FLUSH_SEC = 5 // don't send heartbeats smaller than this (keep accumulating)
const MAX_PENDING_SEC = 240 // hard cap per heartbeat (safety)

type Segment = {
  sid: string
  source: string
  topicId: number | null
  date: string
  pendingSec: number
}

function localDate(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function newSid() {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  return `s-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

/**
 * Silently tracks ACTIVE study time (tab visible) and reports it to
 * /api/study in ~30s heartbeats. A new segment starts whenever the study
 * context (tab / topic) changes, so time can be attributed per topic.
 */
export default function StudyTracker({ source }: { source: string }) {
  const segRef = useRef<Segment>({
    sid: newSid(),
    source,
    topicId: null,
    date: localDate(),
    pendingSec: 0,
  })
  const lastTickRef = useRef<number>(Date.now())
  const sourceRef = useRef(source)

  // --- heartbeat sender ---
  const send = (payload: Segment, addSec: number, beacon = false) => {
    const body = JSON.stringify({
      sid: payload.sid,
      source: payload.source,
      topicId: payload.topicId,
      date: payload.date,
      addSec: Math.round(addSec),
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
    }).catch(() => {
      /* silent — next heartbeat will carry the time */
    })
  }

  const flush = (beacon = false) => {
    const seg = segRef.current
    if (!seg || seg.pendingSec < MIN_FLUSH_SEC) return
    const amount = Math.min(seg.pendingSec, MAX_PENDING_SEC)
    seg.pendingSec -= amount
    if (seg.pendingSec < 0) seg.pendingSec = 0
    send(seg, amount, beacon)
  }

  // --- source prop change (tab switch) → new segment ---
  useEffect(() => {
    if (sourceRef.current === source) return
    sourceRef.current = source
    flush()
    segRef.current = {
      sid: newSid(),
      source,
      topicId: null,
      date: localDate(),
      pendingSec: 0,
    }
  }, [source])

  // --- main machinery (mounted once) ---
  useEffect(() => {
    const onContext = (e: Event) => {
      const detail = (e as CustomEvent<StudyContextDetail>).detail ?? {}
      const cur = segRef.current
      const nextTopic = detail.topicId === undefined ? cur.topicId : detail.topicId ?? null
      const nextSource = detail.source ?? cur.source
      const changed = nextTopic !== cur.topicId || nextSource !== cur.source
      if (!changed) return
      flush()
      segRef.current = {
        sid: newSid(),
        source: nextSource,
        topicId: nextTopic,
        date: localDate(),
        pendingSec: 0,
      }
    }

    const onVisibility = () => {
      lastTickRef.current = Date.now()
      if (document.visibilityState === 'hidden') flush()
    }

    const onPageHide = () => flush(true)

    const timer = window.setInterval(() => {
      const now = Date.now()
      const delta = (now - lastTickRef.current) / 1000
      lastTickRef.current = now
      if (document.visibilityState === 'visible') {
        segRef.current.pendingSec += Math.max(0, Math.min(60, delta))
        if (segRef.current.pendingSec >= FLUSH_EVERY_SEC) flush()
      }
    }, TICK_MS)

    window.addEventListener(EVENT, onContext)
    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('pagehide', onPageHide)

    return () => {
      window.clearInterval(timer)
      window.removeEventListener(EVENT, onContext)
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('pagehide', onPageHide)
      flush(true)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return null
}
