'use client'

import { useEffect, useMemo, useState } from 'react'
import {
  UserRound, Clock, Flame, CalendarCheck, TrendingUp, History,
  Target, BookOpen, Zap, ListChecks, Database, Gamepad2, Layers,
  BarChart3, StickyNote, FolderOpen, LayoutDashboard, CalendarDays, Settings,
  Code2, Users,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { readSessionCache, writeSessionCache } from '@/lib/client-cache'
import type { AuthUser } from '@/components/prep/types'

type ProfileData = {
  user: { id: number; name: string; email: string; createdAt: string } | null
  totals: {
    totalSec: number
    todaySec: number
    weekSec: number
    activeDays: number
    streak: number
    sessionsCount: number
    avgSecPerDay: number
  }
  byTopic: { id: number; name: string; color: string; icon: string; category: string; sec: number }[]
  bySource: { source: string; sec: number }[]
  last30: { date: string; sec: number }[]
  planner: {
    totalItems: number
    doneItems: number
    recentDone: number
    recentTotal: number
    completionPct: number | null
  }
  recentSessions: {
    id: number
    source: string
    topic: { id: number; name: string; color: string } | null
    date: string
    startedAt: string
    durationSec: number
  }[]
}

const SOURCE_META: Record<string, { label: string; icon: typeof BookOpen; cls: string }> = {
  dashboard: { label: 'Dashboard', icon: LayoutDashboard, cls: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300' },
  topics: { label: 'Topics', icon: FolderOpen, cls: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300' },
  questions: { label: 'Questions', icon: BookOpen, cls: 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300' },
  study: { label: 'Smart Study', icon: Zap, cls: 'bg-violet-100 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300' },
  cards: { label: 'Flashcards', icon: Layers, cls: 'bg-teal-100 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300' },
  mcq: { label: 'MCQ Test', icon: ListChecks, cls: 'bg-sky-100 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300' },
  sql: { label: 'SQL Lab', icon: Database, cls: 'bg-cyan-100 dark:bg-cyan-950/60 text-cyan-700 dark:text-cyan-300' },
  code: { label: 'Code Lab', icon: Code2, cls: 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300' },
  friends: { label: 'Friends', icon: Users, cls: 'bg-pink-100 dark:bg-pink-950/60 text-pink-700 dark:text-pink-300' },
  games: { label: 'Games', icon: Gamepad2, cls: 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300' },
  insights: { label: 'Insights', icon: BarChart3, cls: 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300' },
  notes: { label: 'Notes', icon: StickyNote, cls: 'bg-orange-100 dark:bg-orange-950/60 text-orange-700 dark:text-orange-300' },
  planner: { label: 'Planner', icon: CalendarDays, cls: 'bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300' },
  settings: { label: 'Settings', icon: Settings, cls: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300' },
}

function fmtDur(sec: number) {
  if (sec <= 0) return '0m'
  if (sec < 60) return `${Math.round(sec)}s`
  const m = Math.round(sec / 60)
  if (m < 60) return `${m}m`
  const h = Math.floor(m / 60)
  return m % 60 === 0 ? `${h}h` : `${h}h ${m % 60}m`
}

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime()
  const min = Math.floor(diff / 60000)
  if (min < 1) return 'just now'
  if (min < 60) return `${min}m ago`
  const h = Math.floor(min / 60)
  if (h < 24) return `${h}h ago`
  return `${Math.floor(h / 24)}d ago`
}

export default function ProfileTab({ user }: { user: AuthUser }) {
  const [data, setData] = useState<ProfileData | null>(() =>
    readSessionCache<ProfileData>(`prepup_cache_profile_${user.id}`)
  )
  const [loading, setLoading] = useState(
    () => !readSessionCache<ProfileData>(`prepup_cache_profile_${user.id}`)
  )

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      try {
        const res = await fetch('/api/profile')
        if (!res.ok) throw new Error()
        const d = await res.json()
        if (!cancelled) {
          setData(d)
          writeSessionCache(`prepup_cache_profile_${user.id}`, d)
        }
      } catch {
        /* silent */
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    // refresh when the planner/study data might have changed
    const onRefresh = () => load()
    window.addEventListener('preppup-refresh-profile', onRefresh)
    return () => {
      cancelled = true
      window.removeEventListener('preppup-refresh-profile', onRefresh)
    }
  }, [])

  const maxSec = useMemo(() => Math.max(60, ...(data?.last30 ?? []).map((d) => d.sec)), [data])
  const memberSince = data?.user?.createdAt
    ? new Date(data.user.createdAt).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })
    : null

  const t = data?.totals

  return (
    <div className="space-y-5">
      {/* HEADER CARD */}
      <div className="rounded-2xl border bg-gradient-to-br from-violet-50 to-indigo-50 dark:from-violet-950/30 dark:to-indigo-950/20 p-5">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-700 text-white text-2xl font-bold shadow-lg">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <h2 className="font-bold text-xl leading-tight flex items-center gap-2">
              <UserRound className="h-5 w-5 text-violet-500" /> {user.name}
            </h2>
            <p className="text-sm text-muted-foreground truncate">{user.email}</p>
            <div className="flex flex-wrap gap-1.5 mt-1.5">
              {memberSince && <Badge variant="outline" className="text-[10px]">Member since {memberSince}</Badge>}
              {t && t.streak > 0 && (
                <Badge className="bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border-0 text-[10px]">
                  <Flame className="h-3 w-3 mr-1" /> {t.streak} day streak
                </Badge>
              )}
              {data?.planner.completionPct !== null && data?.planner.completionPct !== undefined && (
                <Badge className="bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-0 text-[10px]">
                  <Target className="h-3 w-3 mr-1" /> {data.planner.completionPct}% plan done (30d)
                </Badge>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* STAT CARDS */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Total study time', value: fmtDur(t?.totalSec ?? 0), icon: Clock, cls: 'from-violet-500 to-indigo-600' },
          { label: 'Aaj', value: fmtDur(t?.todaySec ?? 0), icon: CalendarCheck, cls: 'from-emerald-500 to-teal-600' },
          { label: 'Last 7 days', value: fmtDur(t?.weekSec ?? 0), icon: TrendingUp, cls: 'from-sky-500 to-blue-600' },
          { label: 'Active days', value: String(t?.activeDays ?? 0), icon: Flame, cls: 'from-rose-500 to-orange-600' },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl border bg-card p-3.5">
            <div className={`flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br ${s.cls} text-white mb-2`}>
              <s.icon className="h-4 w-4" />
            </div>
            <p className="text-xl font-bold leading-none">{s.value}</p>
            <p className="text-[11px] text-muted-foreground mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* LAST 30 DAYS CHART */}
      <div className="rounded-2xl border bg-card p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-bold text-sm flex items-center gap-1.5">
            <BarChart3 className="h-4 w-4 text-violet-500" /> Last 30 days — study time
          </h3>
          {t && t.avgSecPerDay > 0 && (
            <span className="text-[11px] text-muted-foreground">avg {fmtDur(t.avgSecPerDay)}/day</span>
          )}
        </div>
        {loading ? (
          <p className="text-xs text-muted-foreground animate-pulse">Loading…</p>
        ) : (
          <div className="flex items-end gap-[3px] h-28">
            {data?.last30.map((d) => (
              <div key={d.date} className="flex-1 group relative h-full flex items-end">
                <div
                  className={`w-full rounded-t-sm transition-all ${
                    d.sec > 0
                      ? 'bg-gradient-to-t from-violet-500 to-indigo-400 group-hover:from-violet-600'
                      : 'bg-muted group-hover:bg-muted/80'
                  }`}
                  style={{ height: `${Math.max(d.sec > 0 ? 8 : 3, (d.sec / maxSec) * 100)}%` }}
                />
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 hidden group-hover:block whitespace-nowrap rounded-md bg-foreground text-background text-[10px] px-1.5 py-0.5 z-10">
                  {d.date.slice(5)} · {fmtDur(d.sec)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* TOPIC-WISE TIME */}
      <div className="rounded-2xl border bg-card p-4">
        <h3 className="font-bold text-sm flex items-center gap-1.5 mb-3">
          <BookOpen className="h-4 w-4 text-emerald-500" /> Topic-wise study time
        </h3>
        {loading ? (
          <p className="text-xs text-muted-foreground animate-pulse">Loading…</p>
        ) : !data?.byTopic.length ? (
          <p className="text-xs text-muted-foreground">
            No topic-wise time recorded yet. Open Questions, MCQs, or Cards for any topic to start tracking automatically.
          </p>
        ) : (
          <div className="space-y-2.5">
            {data.byTopic.slice(0, 8).map((topic) => {
              const pct = data.totals.totalSec > 0 ? Math.round((topic.sec / data.totals.totalSec) * 100) : 0
              return (
                <div key={topic.id}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-medium truncate">{topic.name}</span>
                    <span className="text-muted-foreground shrink-0 ml-2">{fmtDur(topic.sec)} · {pct}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500"
                      style={{ width: `${Math.max(3, pct)}%` }}
                    />
                  </div>
                </div>
              )
            })}
            {data.byTopic.length > 8 && (
              <p className="text-[11px] text-muted-foreground">+ {data.byTopic.length - 8} more topics</p>
            )}
          </div>
        )}
      </div>

      {/* WHERE TIME WENT + RECENT ACTIVITY */}
      <div className="grid md:grid-cols-2 gap-4">
        <div className="rounded-2xl border bg-card p-4">
          <h3 className="font-bold text-sm flex items-center gap-1.5 mb-3">
            <Zap className="h-4 w-4 text-amber-500" /> Kahan time laga
          </h3>
          {loading ? (
            <p className="text-xs text-muted-foreground animate-pulse">Loading…</p>
          ) : !data?.bySource.length ? (
            <p className="text-xs text-muted-foreground">Koi data nahi.</p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {data.bySource.map((s) => {
                const meta = SOURCE_META[s.source] ?? { label: s.source, icon: Zap, cls: 'bg-muted text-foreground' }
                const Icon = meta.icon
                return (
                  <span key={s.source} className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${meta.cls}`}>
                    <Icon className="h-3 w-3" /> {meta.label} · {fmtDur(s.sec)}
                  </span>
                )
              })}
            </div>
          )}
        </div>

        <div className="rounded-2xl border bg-card p-4">
          <h3 className="font-bold text-sm flex items-center gap-1.5 mb-3">
            <History className="h-4 w-4 text-sky-500" /> Recent activity
          </h3>
          {loading ? (
            <p className="text-xs text-muted-foreground animate-pulse">Loading…</p>
          ) : !data?.recentSessions.length ? (
            <p className="text-xs text-muted-foreground">No study sessions yet. Start studying on the site to track your time.</p>
          ) : (
            <ul className="space-y-2">
              {data.recentSessions.slice(0, 6).map((s) => {
                const meta = SOURCE_META[s.source] ?? { label: s.source, icon: Zap, cls: 'bg-muted text-foreground' }
                const Icon = meta.icon
                return (
                  <li key={s.id} className="flex items-center gap-2.5 text-xs">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-muted">
                      <Icon className="h-3.5 w-3.5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium truncate">
                        {s.topic ? s.topic.name : meta.label}
                      </p>
                      <p className="text-[10px] text-muted-foreground">
                        {s.date === new Date().toISOString().slice(0, 10)
                          ? timeAgo(s.startedAt)
                          : s.date} · {meta.label}
                      </p>
                    </div>
                    <Badge variant="secondary" className="bg-sky-100 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 text-[10px] shrink-0">
                      <Clock className="h-3 w-3 mr-0.5" /> {fmtDur(s.durationSec)}
                    </Badge>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
