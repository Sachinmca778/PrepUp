'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  CheckCircle2,
  ChevronLeft,
  Cpu,
  Eye,
  Lightbulb,
  Play,
  RotateCcw,
  Star,
  Terminal,
  Trophy,
  XCircle,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  createInitialRedisStore,
  executeRedisScript,
  REDIS_PROBLEMS,
  type RedisExecLine,
  type RedisProblem,
  type RedisStore,
} from '@/lib/redisLab'

type View = 'problems' | 'keys' | 'cli'
type StatusFilter = 'all' | 'unsolved' | 'solved' | 'starred'

const SOLVED_KEY = 'prepup_redis_lab_solved_v1'
const STARRED_KEY = 'prepup_redis_lab_starred_v1'

function diffBadge(diff: string) {
  if (diff === 'EASY') return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
  if (diff === 'MEDIUM') return 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
  return 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
}

export default function RedisPlayground() {
  const [view, setView] = useState<View>('problems')
  const [store, setStore] = useState<RedisStore>(() => createInitialRedisStore())
  const [activeProblem, setActiveProblem] = useState<RedisProblem | null>(null)
  const [script, setScript] = useState('')
  const [lines, setLines] = useState<RedisExecLine[]>([])
  const [verdict, setVerdict] = useState<{ ok: boolean; message: string } | null>(null)
  const [showHint, setShowHint] = useState(false)
  const [showSolution, setShowSolution] = useState(false)
  const [cliScript, setCliScript] = useState(
    'GET user:101:name\nHGETALL product:42\nZREVRANGE leaderboard:dsa 0 -1 WITHSCORES'
  )
  const [cliLines, setCliLines] = useState<RedisExecLine[]>([])
  const [solvedIds, setSolvedIds] = useState<number[]>([])
  const [starredIds, setStarredIds] = useState<number[]>([])
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')

  useEffect(() => {
    const id = window.setTimeout(() => {
      try {
        const raw = localStorage.getItem(SOLVED_KEY)
        if (raw) {
          const parsed = JSON.parse(raw)
          if (Array.isArray(parsed)) setSolvedIds(parsed.map(Number))
        }
        const rawStar = localStorage.getItem(STARRED_KEY)
        if (rawStar) {
          const parsedStar = JSON.parse(rawStar)
          if (Array.isArray(parsedStar)) setStarredIds(parsedStar.map(Number))
        }
      } catch {
        /* ignore */
      }
    }, 0)
    return () => window.clearTimeout(id)
  }, [])

  const toggleStar = useCallback((pid: number) => {
    setStarredIds((prev) => {
      const next = prev.includes(pid) ? prev.filter((id) => id !== pid) : [...prev, pid]
      try {
        localStorage.setItem(STARRED_KEY, JSON.stringify(next))
      } catch {
        /* ignore */
      }
      return next
    })
  }, [])

  const markSolved = useCallback((pid: number) => {
    setSolvedIds((prev) => {
      if (prev.includes(pid)) return prev
      const next = [...prev, pid]
      try {
        localStorage.setItem(SOLVED_KEY, JSON.stringify(next))
      } catch {
        /* ignore */
      }
      return next
    })
  }, [])

  const openProblem = (p: RedisProblem) => {
    setActiveProblem(p)
    setScript('')
    setLines([])
    setVerdict(null)
    setShowHint(false)
    setShowSolution(false)
  }

  const runProblem = () => {
    if (!activeProblem) return
    const nextStore = structuredClone(store)
    const out = executeRedisScript(script, nextStore)
    setStore(nextStore)
    setLines(out)
    const v = activeProblem.verify(out, nextStore)
    setVerdict(v)
    if (v.ok) markSolved(activeProblem.id)
  }

  const runCli = () => {
    const nextStore = structuredClone(store)
    const out = executeRedisScript(cliScript, nextStore)
    setStore(nextStore)
    setCliLines(out)
  }

  const resetStore = () => {
    setStore(createInitialRedisStore())
    setLines([])
    setVerdict(null)
    setCliLines([])
  }

  const solvedSet = useMemo(() => new Set(solvedIds), [solvedIds])
  const starredSet = useMemo(() => new Set(starredIds), [starredIds])
  const storeEntries = useMemo(() => Object.entries(store), [store])

  const filteredProblems = useMemo(() => {
    return REDIS_PROBLEMS.filter((p) => {
      if (statusFilter === 'solved') return solvedSet.has(p.id)
      if (statusFilter === 'unsolved') return !solvedSet.has(p.id)
      if (statusFilter === 'starred') return starredSet.has(p.id)
      return true
    })
  }, [statusFilter, solvedSet, starredSet])

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="rounded-xl border bg-card p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-600 text-white shadow-sm">
            <Cpu className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-bold text-base sm:text-lg flex items-center gap-2">
              Redis Lab
              <Badge variant="secondary" className="text-xs">
                <Trophy className="h-3 w-3 mr-1 text-amber-500" />
                {solvedIds.length}/{REDIS_PROBLEMS.length} Solved
              </Badge>
            </h2>
            <p className="text-xs text-muted-foreground">
              Interactive <code className="font-mono">redis-cli</code> — practice <code className="font-mono">SET NX PX</code>, <code className="font-mono">HSET</code>, <code className="font-mono">LPUSH</code>, <code className="font-mono">ZADD</code>, <code className="font-mono">SCAN</code>, <code className="font-mono">PFADD</code> & <code className="font-mono">MULTI/EXEC</code>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <Button
            size="sm"
            variant={view === 'problems' ? 'default' : 'outline'}
            onClick={() => setView('problems')}
          >
            Challenges ({REDIS_PROBLEMS.length})
          </Button>
          <Button
            size="sm"
            variant={view === 'keys' ? 'default' : 'outline'}
            onClick={() => setView('keys')}
          >
            Key Inspector ({storeEntries.length})
          </Button>
          <Button
            size="sm"
            variant={view === 'cli' ? 'default' : 'outline'}
            onClick={() => setView('cli')}
            className="gap-1.5"
          >
            <Terminal className="h-3.5 w-3.5" />
            redis-cli
          </Button>
          <Button size="sm" variant="ghost" onClick={resetStore} title="Reset demo keys">
            <RotateCcw className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {/* PROBLEMS */}
      {view === 'problems' && !activeProblem && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'all', label: `All (${REDIS_PROBLEMS.length})` },
                { id: 'unsolved', label: `Unsolved (${REDIS_PROBLEMS.length - solvedIds.length})` },
                { id: 'solved', label: `Solved (${solvedIds.length})` },
                { id: 'starred', label: `Starred (${starredIds.length})` },
              ] as const
            ).map((f) => (
              <Button
                key={f.id}
                size="sm"
                variant={statusFilter === f.id ? 'default' : 'outline'}
                onClick={() => setStatusFilter(f.id)}
                className={`h-7 text-xs gap-1 ${
                  statusFilter === f.id && f.id === 'starred' ? 'bg-amber-500 hover:bg-amber-600 text-white' : ''
                }`}
              >
                {f.id === 'starred' && (
                  <Star
                    className={`h-3 w-3 ${
                      statusFilter === 'starred' ? 'fill-white text-white' : 'fill-amber-400 text-amber-500'
                    }`}
                  />
                )}
                {f.label}
              </Button>
            ))}
          </div>

          {filteredProblems.length === 0 ? (
            <div className="rounded-xl border bg-card p-8 text-center text-sm text-muted-foreground">
              No challenges in this filter yet.
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {filteredProblems.map((p) => {
                const done = solvedSet.has(p.id)
                const isStarred = starredSet.has(p.id)
                return (
                  <div
                    key={p.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => openProblem(p)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        openProblem(p)
                      }
                    }}
                    className="rounded-xl border bg-card p-4 text-left hover:border-rose-500/60 transition-colors space-y-2 cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono text-muted-foreground">#{p.id}</span>
                        <Badge className={`text-[10px] border-0 ${diffBadge(p.difficulty)}`}>
                          {p.difficulty}
                        </Badge>
                        <Badge variant="outline" className="text-[10px]">
                          {p.category}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            toggleStar(p.id)
                          }}
                          title={isStarred ? 'Remove star' : 'Star challenge'}
                          className="p-1 rounded hover:bg-muted transition-colors"
                          aria-label="Toggle star"
                        >
                          <Star
                            className={`h-4 w-4 ${
                              isStarred ? 'fill-amber-400 text-amber-500' : 'text-muted-foreground'
                            }`}
                          />
                        </button>
                        {done && <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />}
                      </div>
                    </div>
                    <p className="font-semibold text-sm">{p.title}</p>
                    <p className="text-xs text-muted-foreground line-clamp-2">{p.prompt}</p>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}

      {/* PROBLEM WORKBENCH */}
      {view === 'problems' && activeProblem && (
        <div className="rounded-xl border bg-card p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Button size="sm" variant="ghost" onClick={() => setActiveProblem(null)} className="gap-1">
              <ChevronLeft className="h-4 w-4" />
              All Challenges
            </Button>
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => toggleStar(activeProblem.id)}
                className="h-7 gap-1 text-xs"
              >
                <Star
                  className={`h-3.5 w-3.5 ${
                    starredSet.has(activeProblem.id) ? 'fill-amber-400 text-amber-500' : 'text-muted-foreground'
                  }`}
                />
                {starredSet.has(activeProblem.id) ? 'Starred' : 'Star'}
              </Button>
              <Badge className={`text-xs border-0 ${diffBadge(activeProblem.difficulty)}`}>
                {activeProblem.difficulty}
              </Badge>
              <Badge variant="outline" className="text-xs">
                {activeProblem.category}
              </Badge>
            </div>
          </div>

          <div className="space-y-1">
            <h3 className="font-bold text-base">
              #{activeProblem.id} · {activeProblem.title}
            </h3>
            <p className="text-sm text-muted-foreground">{activeProblem.prompt}</p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="outline" onClick={() => setShowHint((v) => !v)} className="gap-1.5">
              <Lightbulb className="h-3.5 w-3.5 text-amber-500" />
              {showHint ? 'Hide Hint' : 'Hint'}
            </Button>
            <Button size="sm" variant="outline" onClick={() => setShowSolution((v) => !v)} className="gap-1.5">
              <Eye className="h-3.5 w-3.5 text-sky-500" />
              {showSolution ? 'Hide Solution' : 'Solution'}
            </Button>
          </div>

          {showHint && (
            <pre className="rounded-lg border border-amber-300/60 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30 p-3 text-xs font-mono overflow-x-auto">
              {activeProblem.hint}
            </pre>
          )}
          {showSolution && (
            <pre className="rounded-lg border bg-muted/50 p-3 text-xs font-mono overflow-x-auto">
              {activeProblem.solution}
            </pre>
          )}

          <textarea
            value={script}
            onChange={(e) => setScript(e.target.value)}
            rows={4}
            spellCheck={false}
            className="w-full rounded-lg border bg-background p-3 font-mono text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
            placeholder="Enter one Redis command per line..."
          />

          <div className="flex items-center gap-2">
            <Button onClick={runProblem} size="sm" className="gap-1.5 bg-rose-600 hover:bg-rose-700 text-white">
              <Play className="h-3.5 w-3.5" />
              Run & Verify
            </Button>
            <Button onClick={() => setScript('')} size="sm" variant="outline">
              Clear
            </Button>
          </div>

          {verdict && (
            <div
              className={`rounded-lg border p-3 text-xs sm:text-sm flex items-center gap-2 ${
                verdict.ok
                  ? 'border-emerald-400/60 bg-emerald-50/80 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200'
                  : 'border-rose-400/60 bg-rose-50/80 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200'
              }`}
            >
              {verdict.ok ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : <XCircle className="h-4 w-4 shrink-0" />}
              <span>{verdict.message}</span>
            </div>
          )}

          {lines.length > 0 && (
            <div className="rounded-lg border bg-black text-slate-200 p-3 font-mono text-xs space-y-2 max-h-72 overflow-y-auto">
              {lines.map((l, idx) => (
                <div key={idx} className="space-y-0.5">
                  <div className="text-rose-400">127.0.0.1:6379&gt; {l.cmd}</div>
                  <pre className={l.ok ? 'text-emerald-300 whitespace-pre-wrap' : 'text-amber-400 whitespace-pre-wrap'}>
                    {l.output}
                  </pre>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* KEY INSPECTOR */}
      {view === 'keys' && (
        <div className="rounded-xl border bg-card p-4 space-y-2">
          <div className="text-xs text-muted-foreground mb-2">
            Live in-memory keys ({storeEntries.length}):
          </div>
          <div className="divide-y rounded-lg border overflow-hidden">
            {storeEntries.map(([k, v]) => {
              const ttlSec = v.expiresAt ? Math.max(0, Math.ceil((v.expiresAt - Date.now()) / 1000)) : null
              return (
                <div key={k} className="p-3 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="font-mono uppercase text-[10px]">
                      {v.type}
                    </Badge>
                    <span className="font-mono font-semibold">{k}</span>
                    {ttlSec !== null && (
                      <Badge variant="secondary" className="text-[10px] font-mono">
                        TTL {ttlSec}s
                      </Badge>
                    )}
                  </div>
                  <pre className="font-mono text-[11px] text-muted-foreground overflow-x-auto max-w-xl">
                    {JSON.stringify(v.val)}
                  </pre>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* FREE CLI */}
      {view === 'cli' && (
        <div className="rounded-xl border bg-card p-4 space-y-3">
          <p className="text-xs text-muted-foreground">
            Run one Redis command per line (supports Strings, Hashes, Lists, Sets, ZSets, HyperLogLog, SCAN, TTL, MULTI/EXEC).
          </p>
          <textarea
            value={cliScript}
            onChange={(e) => setCliScript(e.target.value)}
            rows={5}
            spellCheck={false}
            className="w-full rounded-lg border bg-background p-3 font-mono text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
          />
          <Button onClick={runCli} size="sm" className="gap-1.5 bg-rose-600 hover:bg-rose-700 text-white">
            <Play className="h-3.5 w-3.5" />
            Execute Commands
          </Button>
          {cliLines.length > 0 && (
            <div className="rounded-lg border bg-black text-slate-200 p-3 font-mono text-xs space-y-2 max-h-80 overflow-y-auto">
              {cliLines.map((l, idx) => (
                <div key={idx} className="space-y-0.5">
                  <div className="text-rose-400">127.0.0.1:6379&gt; {l.cmd}</div>
                  <pre className={l.ok ? 'text-emerald-300 whitespace-pre-wrap' : 'text-amber-400 whitespace-pre-wrap'}>
                    {l.output}
                  </pre>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
