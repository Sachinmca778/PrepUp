'use client'

import { useEffect, useState } from 'react'
import { Clock, Plus, Sparkles, X, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useToast } from '@/hooks/use-toast'
import type { Topic } from '@/components/prep/types'

const EXTERNAL_SOURCES = [
  { key: 'chatgpt', label: 'ChatGPT' },
  { key: 'leetcode', label: 'LeetCode' },
  { key: 'docs', label: 'Docs' },
  { key: 'video', label: 'Video' },
  { key: 'book', label: 'Book' },
  { key: 'external', label: 'Other' },
] as const

const QUICK_MINS = [10, 15, 25, 45, 60]

function fmtAway(sec: number): string {
  const s = Math.max(0, Math.floor(sec))
  if (s < 60) return `${s}s`
  const m = Math.floor(s / 60)
  const rem = s % 60
  return rem > 0 ? `${m}m ${rem}s` : `${m}m`
}

export default function ExternalStudyControls({
  topics,
  open,
  onOpenChange,
  onLogged,
}: {
  topics: Topic[]
  open: boolean
  onOpenChange: (v: boolean) => void
  onLogged: () => void
}) {
  const [awayPrompt, setAwayPrompt] = useState<{
    awaySec: number
    topicId: number | null
    source: string
  } | null>(null)
  const [awaySource, setAwaySource] = useState('chatgpt')
  const [loggingAway, setLoggingAway] = useState(false)

  const [source, setSource] = useState('chatgpt')
  const [topicId, setTopicId] = useState('none')
  const [minutes, setMinutes] = useState('20')
  const [saving, setSaving] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    const onAwayReturn = (e: Event) => {
      const detail = (e as CustomEvent<{ awaySec?: number; topicId?: number | null; source?: string }>).detail
      if (!detail?.awaySec || detail.awaySec < 30) return
      setAwayPrompt({
        awaySec: detail.awaySec,
        topicId: detail.topicId ?? null,
        source: detail.source ?? 'study',
      })
    }
    const onOpenManual = () => onOpenChange(true)

    window.addEventListener('preppup-away-return', onAwayReturn)
    window.addEventListener('preppup-open-log-study', onOpenManual)
    return () => {
      window.removeEventListener('preppup-away-return', onAwayReturn)
      window.removeEventListener('preppup-open-log-study', onOpenManual)
    }
  }, [onOpenChange])

  const logExternal = async (opts: { addSec: number; source: string; topicId: number | null }) => {
    const res = await fetch('/api/study', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        manual: true,
        addSec: opts.addSec,
        source: opts.source,
        topicId: opts.topicId,
      }),
    })
    if (!res.ok) throw new Error()
    onLogged()
    window.dispatchEvent(new Event('preppup-refresh'))
  }

  const handleAcceptAway = async () => {
    if (!awayPrompt || loggingAway) return
    setLoggingAway(true)
    try {
      const exactSec = Math.max(30, Math.min(7200, Math.floor(awayPrompt.awaySec)))
      const label = fmtAway(exactSec)
      await logExternal({
        addSec: exactSec,
        source: awaySource,
        topicId: awayPrompt.topicId,
      })
      toast({
        title: `+${label} External Study Logged`,
        description: `${awaySource.toUpperCase()} time has been added to today's study total.`,
      })
      setAwayPrompt(null)
    } catch {
      toast({ title: 'Could not log study time', variant: 'destructive' })
    } finally {
      setLoggingAway(false)
    }
  }

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const mins = Math.max(1, Math.min(120, Math.floor(Number(minutes) || 0)))
    if (!mins) {
      toast({ title: 'Enter valid minutes (1–120)', variant: 'destructive' })
      return
    }
    setSaving(true)
    try {
      await logExternal({
        addSec: mins * 60,
        source,
        topicId: topicId === 'none' ? null : Number(topicId),
      })
      toast({
        title: `+${mins}m Logged (${source.toUpperCase()})`,
        description: 'Your external study time and timeline have been updated.',
      })
      onOpenChange(false)
    } catch {
      toast({ title: 'Failed to log study time', variant: 'destructive' })
    } finally {
      setSaving(false)
    }
  }

  const awayLabel = awayPrompt ? fmtAway(awayPrompt.awaySec) : ''

  return (
    <>
      {/* Welcome Back Prompt (Option #1) */}
      {awayPrompt && (
        <div className="fixed bottom-20 sm:bottom-5 right-3 sm:right-5 left-3 sm:left-auto sm:w-[360px] z-50 rounded-2xl border border-sky-300 dark:border-sky-800 bg-card/95 backdrop-blur shadow-xl p-3.5 space-y-2.5">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-xl bg-sky-100 dark:bg-sky-950 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
                <Sparkles className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-foreground">
                  Welcome back! You were away for {awayLabel}
                </p>
                <p className="text-[11px] text-muted-foreground">
                  Were you studying externally (ChatGPT / LeetCode / Docs)?
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setAwayPrompt(null)}
              className="p-1 text-muted-foreground hover:text-foreground"
              aria-label="Dismiss"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex flex-wrap gap-1">
            {EXTERNAL_SOURCES.slice(0, 4).map((s) => (
              <button
                key={s.key}
                type="button"
                onClick={() => setAwaySource(s.key)}
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium border transition-colors ${
                  awaySource === s.key
                    ? 'bg-sky-600 text-white border-sky-600'
                    : 'bg-muted/60 text-muted-foreground hover:text-foreground border-border'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-end gap-2">
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className="h-7 text-xs"
              onClick={() => setAwayPrompt(null)}
            >
              Ignore
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={loggingAway}
              onClick={handleAcceptAway}
              className="h-7 text-xs bg-sky-600 hover:bg-sky-500 text-white"
            >
              <Check className="h-3.5 w-3.5 mr-1" />
              Log +{awayLabel}
            </Button>
          </div>
        </div>
      )}

      {/* Quick Manual Log Study Time Dialog (Option #3) */}
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-sky-500" />
              Log External Study Time
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleManualSubmit} className="space-y-4">
            <p className="text-xs text-muted-foreground">
              Log time spent studying on ChatGPT, LeetCode, Docs, or Books — it will be added to your Today / All-Time timer and Study Timeline.
            </p>

            <div className="space-y-1.5">
              <Label className="text-xs">Where did you study?</Label>
              <div className="flex flex-wrap gap-1.5">
                {EXTERNAL_SOURCES.map((s) => (
                  <button
                    key={s.key}
                    type="button"
                    onClick={() => setSource(s.key)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors ${
                      source === s.key
                        ? 'bg-sky-600 text-white border-sky-600'
                        : 'bg-muted/50 text-foreground border-border hover:bg-muted'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Topic (optional)</Label>
              <Select value={topicId} onValueChange={setTopicId}>
                <SelectTrigger className="h-9 text-sm">
                  <SelectValue placeholder="General Study" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">General Study</SelectItem>
                  {topics.map((t) => (
                    <SelectItem key={t.id} value={String(t.id)}>
                      {t.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Duration (minutes)</Label>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {QUICK_MINS.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMinutes(String(m))}
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold border transition-colors ${
                      minutes === String(m)
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-muted/50 text-muted-foreground hover:text-foreground border-border'
                    }`}
                  >
                    {m}m
                  </button>
                ))}
              </div>
              <Input
                type="number"
                min={1}
                max={120}
                value={minutes}
                onChange={(e) => setMinutes(e.target.value)}
                placeholder="Minutes (1–120)"
                className="h-9"
              />
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <Button type="button" variant="outline" size="sm" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={saving}
                className="bg-sky-600 hover:bg-sky-500 text-white"
              >
                <Plus className="h-3.5 w-3.5 mr-1" />
                {saving ? 'Logging…' : 'Add Study Time'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
