'use client'

import { useCallback, useEffect, useState } from 'react'
import { CalendarDays, CheckCircle2, Circle, Plus, Sunset, Trash2 } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

type PlanItem = {
  id: number
  date: string
  title: string
  topicId: number | null
  topic: { id: number; name: string; color: string; icon: string } | null
  targetCount: number
  doneCount: number
  status: string
  kind?: string
}

type DayAgg = { studySec: number; total: number; done: number; skipped: number }

function localDate(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function fmtMin(sec: number) {
  if (sec <= 0) return null
  const m = Math.round(sec / 60)
  return m < 60 ? `${m}m` : `${Math.floor(m / 60)}h ${m % 60}m`
}

export default function TodayPlanCard({ onOpenPlanner }: { onOpenPlanner: () => void }) {
  const [items, setItems] = useState<PlanItem[]>([])
  const [todayAgg, setTodayAgg] = useState<DayAgg | null>(null)
  const [loaded, setLoaded] = useState(false)

  const load = useCallback(async () => {
    try {
      const now = new Date()
      const today = localDate(now)
      const month = today.slice(0, 7)
      const res = await fetch(`/api/planner?month=${month}`)
      if (!res.ok) throw new Error()
      const data = await res.json()
      setItems((data.items ?? []).filter((i: PlanItem) => i.date === today))
      setTodayAgg(data.days?.[today] ?? null)
    } catch {
      /* silent */
    } finally {
      setLoaded(true)
    }
  }, [])

  useEffect(() => {
    load()
    window.addEventListener('preppup-refresh', load)
    return () => window.removeEventListener('preppup-refresh', load)
  }, [load])

  const toggle = async (item: PlanItem) => {
    const next = item.status === 'DONE' ? 'PENDING' : 'DONE'
    setItems((its) => its.map((i) => (i.id === item.id ? { ...i, status: next } : i)))
    try {
      await fetch('/api/planner', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: item.id, status: next }),
      })
      load()
    } catch {
      load()
    }
  }

  const skip = async (item: PlanItem) => {
    setItems((its) => its.map((i) => (i.id === item.id ? { ...i, status: 'SKIPPED' } : i)))
    try {
      await fetch('/api/planner', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: item.id, status: 'SKIPPED' }),
      })
      load()
    } catch {
      load()
    }
  }

  const remove = async (item: PlanItem) => {
    setItems((its) => its.filter((i) => i.id !== item.id))
    try {
      await fetch(`/api/planner?id=${item.id}`, { method: 'DELETE' })
      load()
    } catch {
      load()
    }
  }

  const pending = items.filter((i) => i.status === 'PENDING')
  const done = items.filter((i) => i.status === 'DONE')
  const studyMin = fmtMin(todayAgg?.studySec ?? 0)

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between text-base">
          <span className="flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-violet-500" />
            Today's Plan
          </span>
          <Button variant="ghost" size="sm" className="h-7 text-xs px-2" onClick={onOpenPlanner}>
            <Plus className="h-3.5 w-3.5 mr-1" /> Planner
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {!loaded ? (
          <p className="text-sm text-muted-foreground animate-pulse py-2">Loading…</p>
        ) : items.length === 0 ? (
          <div className="text-center py-3">
            <p className="text-sm text-muted-foreground">No goals scheduled for today.</p>
            <Button variant="outline" size="sm" className="mt-2 h-8" onClick={onOpenPlanner}>
              <CalendarDays className="h-3.5 w-3.5 mr-1.5" /> Create Plan
            </Button>
          </div>
        ) : (
          <div className="space-y-1.5">
            {items.map((item) => (
              <div key={item.id} className="flex items-center gap-2 group">
                <button onClick={() => toggle(item)} className="shrink-0" title={item.status === 'DONE' ? 'Undo' : 'Mark done'}>
                  {item.status === 'DONE' ? (
                    <CheckCircle2 className="h-[18px] w-[18px] text-emerald-500" />
                  ) : (
                    <Circle className="h-[18px] w-[18px] text-muted-foreground hover:text-emerald-500 transition-colors" />
                  )}
                </button>
                <span
                  className={`text-sm truncate flex-1 ${
                    item.status === 'DONE' ? 'line-through text-muted-foreground' : item.status === 'SKIPPED' ? 'text-muted-foreground/70 italic' : ''
                  }`}
                >
                  {item.title}
                  {item.kind === 'UNPLANNED' && (
                    <span className="text-[10px] font-semibold text-amber-700 dark:text-amber-300 bg-amber-100 dark:bg-amber-950/60 px-1.5 py-0.5 rounded ml-1.5">
                      ⚡ Extra
                    </span>
                  )}
                  {item.topic && <span className="text-[10px] text-muted-foreground ml-1.5">· {item.topic.name}</span>}
                  {item.targetCount > 0 && (
                    <span className="text-[10px] text-muted-foreground ml-1.5">
                      · {item.doneCount}/{item.targetCount}Q
                    </span>
                  )}
                </span>
                {item.status === 'PENDING' && (
                  <button
                    onClick={() => skip(item)}
                    className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-muted text-muted-foreground"
                    title="Skip"
                  >
                    <Sunset className="h-3.5 w-3.5" />
                  </button>
                )}
                <button
                  onClick={() => remove(item)}
                  className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-rose-50 dark:hover:bg-rose-950/40 text-muted-foreground hover:text-rose-600"
                  title="Delete"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
            <div className="flex items-center justify-between pt-1.5 text-[11px] text-muted-foreground border-t mt-2">
              <span>
                {done.length}/{items.length} done{studyMin ? ` · ${studyMin} studied` : ''}
              </span>
              {pending.length === 0 && done.length > 0 && <span className="text-emerald-600 font-semibold">All done! 🎉</span>}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
