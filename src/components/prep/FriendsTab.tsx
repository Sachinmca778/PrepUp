'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Users, Trophy, Flame, Clock, Target, RefreshCw, BookOpen, Code2,
  ListChecks, Crown, Medal, Loader2,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useToast } from '@/hooks/use-toast'
import { readSessionCache, writeSessionCache } from '@/lib/client-cache'

type Row = {
  id: number
  rank: number
  name: string
  emailHint: string
  isMe: boolean
  todaySec: number
  weekSec: number
  totalSec: number
  planTotal: number
  planDone: number
  planRate: number
  topicsRead: number
  learned: number
  codeSolved: number
  quizAvg: number | null
  streak: number
  xp: number
  level: { level: number; title: string }
  lastActiveAt: string | null
}

function fmtDur(sec: number) {
  if (sec <= 0) return '0m'
  const m = Math.round(sec / 60)
  if (m < 60) return `${m}m`
  const h = Math.floor(m / 60)
  return `${h}h ${m % 60}m`
}

function timeAgo(iso: string | null) {
  if (!iso) return 'never'
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  const days = Math.floor(hrs / 24)
  return `${days}d ago`
}

const MEDAL = ['🥇', '🥈', '🥉']

export default function FriendsTab() {
  const [rows, setRows] = useState<Row[]>(() => readSessionCache<Row[]>('prepup_cache_friends') ?? [])
  const [loading, setLoading] = useState(() => !readSessionCache<Row[]>('prepup_cache_friends'))
  const [sortBy, setSortBy] = useState<'week' | 'total' | 'xp'>('week')
  const { toast } = useToast()

  const load = useCallback(async () => {
    try {
      const res = await fetch('/api/leaderboard')
      if (!res.ok) throw new Error()
      const data = await res.json()
      const list = data.rows ?? []
      setRows(list)
      writeSessionCache('prepup_cache_friends', list)
    } catch {
      toast({ title: 'Failed to load leaderboard', variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }, [toast])

  useEffect(() => {
    load()
  }, [load])

  const sorted = useMemo(() => {
    const arr = [...rows]
    if (sortBy === 'total') arr.sort((a, b) => b.totalSec - a.totalSec || b.weekSec - a.weekSec)
    else if (sortBy === 'xp') arr.sort((a, b) => b.xp - a.xp || b.totalSec - a.totalSec)
    else arr.sort((a, b) => b.weekSec - a.weekSec || b.totalSec - a.totalSec)
    return arr.map((r, i) => ({ ...r, viewRank: i + 1 }))
  }, [rows, sortBy])

  const me = rows.find((r) => r.isMe)
  const maxWeek = Math.max(1, ...rows.map((r) => r.weekSec))
  const avgWeek = rows.length ? rows.reduce((s, r) => s + r.weekSec, 0) / rows.length : 0
  const podium = sorted.slice(0, 3)

  return (
    <div className="space-y-4">
      {/* HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 to-rose-600 text-white shadow-md">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-bold text-lg leading-tight">Friends & Comparison</h2>
            <p className="text-xs text-muted-foreground">All PrepUp users&apos; study time, plan completion, and XP in one place</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex rounded-full border overflow-hidden text-[11px] font-semibold">
            {([['week', 'This week'], ['total', 'All time'], ['xp', 'XP']] as const).map(([k, label]) => (
              <button
                key={k}
                onClick={() => setSortBy(k)}
                className={`px-3 py-1.5 transition-colors ${sortBy === k ? 'bg-foreground text-background' : 'bg-card text-muted-foreground hover:bg-muted'}`}
              >
                {label}
              </button>
            ))}
          </div>
          <Button variant="ghost" size="sm" onClick={load} aria-label="Refresh">
            <RefreshCw className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="h-64 rounded-xl bg-muted animate-pulse" />
      ) : rows.length === 0 ? (
        <div className="rounded-2xl border border-dashed p-10 text-center">
          <p className="text-4xl mb-3">👥</p>
          <p className="font-medium">Koi user nahi mila</p>
        </div>
      ) : (
        <>
          {/* MY CARD */}
          {me && (
            <div className="rounded-2xl border bg-gradient-to-br from-violet-50 to-indigo-50 dark:from-violet-950/30 dark:to-indigo-950/30 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-indigo-700 text-white font-bold text-lg">
                    {me.name.charAt(0).toUpperCase()}
                  </span>
                  <div>
                    <p className="font-bold flex items-center gap-1.5">
                      Aap — {me.name}
                      {me.rank <= 3 && <Crown className="h-4 w-4 text-amber-500" />}
                    </p>
                    <p className="text-xs text-muted-foreground">Rank #{me.rank} of {rows.length} · Lv {me.level.level} {me.level.title}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 text-xs">
                  <Badge className="bg-sky-100 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 border-0"><Clock className="h-3 w-3 mr-1" /> Aaj {fmtDur(me.todaySec)}</Badge>
                  <Badge className="bg-violet-100 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300 border-0"><Clock className="h-3 w-3 mr-1" /> Week {fmtDur(me.weekSec)}</Badge>
                  <Badge className="bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-0"><Flame className="h-3 w-3 mr-1" /> {me.streak}d streak</Badge>
                </div>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                {me.weekSec >= avgWeek
                  ? `Aap average se ${fmtDur(me.weekSec - avgWeek)} aage ho 🎉`
                  : `${fmtDur(Math.max(60, avgWeek - me.weekSec))} behind the group average — keep going!`}
              </p>
            </div>
          )}

          {/* PODIUM */}
          {podium.length >= 2 && (
            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              {podium.map((r, i) => (
                <div
                  key={r.id}
                  className={`rounded-2xl border p-3 text-center space-y-1.5 ${
                    r.isMe ? 'border-violet-400 bg-violet-50/70 dark:bg-violet-950/30 ring-2 ring-violet-500/30' : 'bg-card'
                  } ${i === 0 ? 'sm:-mt-2 sm:pb-5' : ''}`}
                >
                  <p className="text-2xl leading-none">{MEDAL[i]}</p>
                  <p className="text-xs font-bold truncate">{r.isMe ? 'Aap' : r.name}</p>
                  <p className="text-[11px] text-muted-foreground flex items-center justify-center gap-1">
                    <Clock className="h-3 w-3" /> {fmtDur(sortBy === 'total' ? r.totalSec : sortBy === 'xp' ? r.totalSec : r.weekSec)}
                  </p>
                  <p className="text-[10px] text-muted-foreground">Lv {r.level.level} · {r.xp} XP</p>
                </div>
              ))}
            </div>
          )}

          {/* FULL TABLE */}
          <div className="rounded-2xl border bg-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs sm:text-sm">
                <thead>
                  <tr className="border-b bg-muted/40 text-muted-foreground">
                    <th className="text-left py-2.5 px-3 font-semibold">#</th>
                    <th className="text-left py-2.5 px-3 font-semibold">User</th>
                    <th className="text-left py-2.5 px-3 font-semibold hidden sm:table-cell">Aaj</th>
                    <th className="text-left py-2.5 px-3 font-semibold">Week</th>
                    <th className="text-left py-2.5 px-3 font-semibold hidden md:table-cell">Total</th>
                    <th className="text-left py-2.5 px-3 font-semibold">Plan</th>
                    <th className="text-left py-2.5 px-3 font-semibold hidden md:table-cell">Padhe topics</th>
                    <th className="text-left py-2.5 px-3 font-semibold hidden lg:table-cell">Learned Q</th>
                    <th className="text-left py-2.5 px-3 font-semibold hidden lg:table-cell"><Code2 className="h-3.5 w-3.5 inline" /></th>
                    <th className="text-left py-2.5 px-3 font-semibold hidden sm:table-cell">Streak</th>
                    <th className="text-left py-2.5 px-3 font-semibold">Last active</th>
                  </tr>
                </thead>
                <tbody>
                  {sorted.map((r) => (
                    <tr key={r.id} className={`border-b last:border-0 ${r.isMe ? 'bg-violet-50/60 dark:bg-violet-950/20 font-semibold' : 'hover:bg-muted/30'}`}>
                      <td className="py-2.5 px-3">{r.viewRank <= 3 ? MEDAL[r.viewRank - 1] : r.viewRank}</td>
                      <td className="py-2.5 px-3">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white ${
                            r.isMe ? 'bg-gradient-to-br from-violet-500 to-indigo-700' : 'bg-gradient-to-br from-slate-400 to-slate-600'
                          }`}>
                            {r.name.charAt(0).toUpperCase()}
                          </span>
                          <span className="truncate">
                            {r.isMe ? 'Aap' : r.name}
                            <span className="block text-[10px] font-normal text-muted-foreground truncate">{r.emailHint}</span>
                          </span>
                        </div>
                      </td>
                      <td className="py-2.5 px-3 hidden sm:table-cell text-muted-foreground">{fmtDur(r.todaySec)}</td>
                      <td className="py-2.5 px-3">
                        <div className="flex items-center gap-1.5">
                          <span className="w-12 shrink-0">{fmtDur(r.weekSec)}</span>
                          <span className="hidden sm:block h-1.5 rounded-full bg-sky-500/80" style={{ width: `${Math.max(4, (r.weekSec / maxWeek) * 70)}px` }} />
                        </div>
                      </td>
                      <td className="py-2.5 px-3 hidden md:table-cell text-muted-foreground">{fmtDur(r.totalSec)}</td>
                      <td className="py-2.5 px-3">
                        <span className={`inline-flex items-center gap-1 ${r.planRate >= 70 ? 'text-emerald-600 dark:text-emerald-400' : r.planRate >= 40 ? 'text-amber-600 dark:text-amber-400' : 'text-muted-foreground'}`}>
                          <Target className="h-3 w-3" /> {r.planTotal > 0 ? `${r.planDone}/${r.planTotal}` : '—'}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 hidden md:table-cell"><BookOpen className="h-3.5 w-3.5 inline text-muted-foreground" /> {r.topicsRead}</td>
                      <td className="py-2.5 px-3 hidden lg:table-cell">{r.learned}</td>
                      <td className="py-2.5 px-3 hidden lg:table-cell">{r.codeSolved}</td>
                      <td className="py-2.5 px-3 hidden sm:table-cell"><Flame className="h-3 w-3 inline text-rose-500" /> {r.streak}d</td>
                      <td className="py-2.5 px-3 text-muted-foreground text-[11px]">{timeAgo(r.lastActiveAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <p className="text-[11px] text-muted-foreground flex items-center gap-1.5">
            <ListChecks className="h-3.5 w-3.5" />
            This data is stored server-side — log in from any device to see the same comparison. Study time is tracked while the tab is open and active.
          </p>
        </>
      )}
    </div>
  )
}
