'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  CheckCircle2,
  ChevronLeft,
  Database,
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
  createInitialMongoState,
  executeMongoCommand,
  MONGO_PROBLEMS,
  type MongoDbState,
  type MongoExecResult,
  type MongoProblem,
} from '@/lib/mongoLab'

type View = 'problems' | 'collections' | 'console'
type StatusFilter = 'all' | 'unsolved' | 'solved' | 'starred'

const SOLVED_KEY = 'prepup_mongo_lab_solved_v1'
const STARRED_KEY = 'prepup_mongo_lab_starred_v1'

function diffBadge(diff: string) {
  if (diff === 'EASY') return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
  if (diff === 'MEDIUM') return 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
  return 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
}

export default function MongoPlayground() {
  const [view, setView] = useState<View>('problems')
  const [dbState, setDbState] = useState<MongoDbState>(() => createInitialMongoState())
  const [activeProblem, setActiveProblem] = useState<MongoProblem | null>(null)
  const [code, setCode] = useState('')
  const [result, setResult] = useState<MongoExecResult | null>(null)
  const [verdict, setVerdict] = useState<{ ok: boolean; message: string } | null>(null)
  const [showHint, setShowHint] = useState(false)
  const [showSolution, setShowSolution] = useState(false)
  const [freeCode, setFreeCode] = useState(
    'db.orders.aggregate([\n  { $match: { status: "PAID" } },\n  { $group: { _id: "$userId", total: { $sum: "$amount" }, orders: { $sum: 1 } } },\n  { $sort: { total: -1 } }\n])'
  )
  const [freeResult, setFreeResult] = useState<MongoExecResult | null>(null)
  const [selectedCol, setSelectedCol] = useState<string>('orders')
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

  const openProblem = (p: MongoProblem) => {
    setActiveProblem(p)
    setCode('')
    setResult(null)
    setVerdict(null)
    setShowHint(false)
    setShowSolution(false)
  }

  const runProblem = () => {
    if (!activeProblem) return
    const nextState = structuredClone(dbState)
    const res = executeMongoCommand(code, nextState)
    setDbState(nextState)
    setResult(res)
    const v = activeProblem.verify(res, nextState)
    setVerdict(v)
    if (v.ok) markSolved(activeProblem.id)
  }

  const runFree = () => {
    const nextState = structuredClone(dbState)
    const res = executeMongoCommand(freeCode, nextState)
    setDbState(nextState)
    setFreeResult(res)
  }

  const resetDb = () => {
    setDbState(createInitialMongoState())
    setResult(null)
    setVerdict(null)
    setFreeResult(null)
  }

  const solvedSet = useMemo(() => new Set(solvedIds), [solvedIds])
  const starredSet = useMemo(() => new Set(starredIds), [starredIds])

  const filteredProblems = useMemo(() => {
    return MONGO_PROBLEMS.filter((p) => {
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
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
            <Database className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-bold text-base sm:text-lg flex items-center gap-2">
              MongoDB Lab
              <Badge variant="secondary" className="text-xs">
                <Trophy className="h-3 w-3 mr-1 text-amber-500" />
                {solvedIds.length}/{MONGO_PROBLEMS.length} Solved
              </Badge>
            </h2>
            <p className="text-xs text-muted-foreground">
              Interactive in-browser <code className="font-mono">mongosh</code> — practice <code className="font-mono">find()</code>, <code className="font-mono">$elemMatch</code>, <code className="font-mono">aggregate()</code>, <code className="font-mono">$lookup</code>, <code className="font-mono">$facet</code> & <code className="font-mono">explain()</code>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <Button
            size="sm"
            variant={view === 'problems' ? 'default' : 'outline'}
            onClick={() => setView('problems')}
          >
            Challenges ({MONGO_PROBLEMS.length})
          </Button>
          <Button
            size="sm"
            variant={view === 'collections' ? 'default' : 'outline'}
            onClick={() => setView('collections')}
          >
            Collections
          </Button>
          <Button
            size="sm"
            variant={view === 'console' ? 'default' : 'outline'}
            onClick={() => setView('console')}
            className="gap-1.5"
          >
            <Terminal className="h-3.5 w-3.5" />
            Free Console
          </Button>
          <Button size="sm" variant="ghost" onClick={resetDb} title="Reset sample collections">
            <RotateCcw className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {/* PROBLEMS VIEW */}
      {view === 'problems' && !activeProblem && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'all', label: `All (${MONGO_PROBLEMS.length})` },
                { id: 'unsolved', label: `Unsolved (${MONGO_PROBLEMS.length - solvedIds.length})` },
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
                    className="rounded-xl border bg-card p-4 text-left hover:border-emerald-500/60 transition-colors space-y-2 cursor-pointer"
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
            <div className="rounded-lg border border-amber-300/60 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30 p-3 text-xs">
              {activeProblem.hint}
            </div>
          )}
          {showSolution && (
            <pre className="rounded-lg border bg-muted/50 p-3 text-xs font-mono overflow-x-auto">
              {activeProblem.solution}
            </pre>
          )}

          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            rows={5}
            spellCheck={false}
            className="w-full rounded-lg border bg-background p-3 font-mono text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            placeholder="db.orders.find(...)"
          />

          <div className="flex items-center gap-2">
            <Button onClick={runProblem} size="sm" className="gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white">
              <Play className="h-3.5 w-3.5" />
              Run & Verify
            </Button>
            <Button onClick={() => setCode('')} size="sm" variant="outline">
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

          {result && (
            <div className="space-y-1.5">
              <div className="text-xs text-muted-foreground font-mono">
                {result.ok ? result.meta : `Error: ${result.error}`}
              </div>
              {result.ok && (
                <pre className="rounded-lg border bg-muted/40 p-3 text-xs font-mono max-h-72 overflow-auto">
                  {JSON.stringify(result.output, null, 2)}
                </pre>
              )}
            </div>
          )}
        </div>
      )}

      {/* COLLECTIONS EXPLORER */}
      {view === 'collections' && (
        <div className="rounded-xl border bg-card p-4 space-y-3">
          <div className="flex flex-wrap gap-2">
            {Object.keys(dbState).map((name) => (
              <Button
                key={name}
                size="sm"
                variant={selectedCol === name ? 'default' : 'outline'}
                onClick={() => setSelectedCol(name)}
              >
                {name} ({dbState[name].docs.length})
              </Button>
            ))}
          </div>
          {dbState[selectedCol] && (
            <div className="space-y-2">
              <div className="text-xs text-muted-foreground">
                <span className="font-semibold text-foreground">Indexes:</span>{' '}
                {dbState[selectedCol].indexes.map((i) => `${i.name} ${JSON.stringify(i.key)}`).join(' · ')}
              </div>
              <pre className="rounded-lg border bg-muted/40 p-3 text-xs font-mono max-h-[420px] overflow-auto">
                {JSON.stringify(dbState[selectedCol].docs, null, 2)}
              </pre>
            </div>
          )}
        </div>
      )}

      {/* FREE CONSOLE */}
      {view === 'console' && (
        <div className="rounded-xl border bg-card p-4 space-y-3">
          <p className="text-xs text-muted-foreground">
            Run any <code className="font-mono">db.&lt;collection&gt;.*</code> command against <code className="font-mono">users</code>, <code className="font-mono">orders</code>, <code className="font-mono">products</code>, or <code className="font-mono">employees</code>.
          </p>
          <textarea
            value={freeCode}
            onChange={(e) => setFreeCode(e.target.value)}
            rows={6}
            spellCheck={false}
            className="w-full rounded-lg border bg-background p-3 font-mono text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <div className="flex items-center gap-2">
            <Button onClick={runFree} size="sm" className="gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white">
              <Play className="h-3.5 w-3.5" />
              Execute
            </Button>
            <Button onClick={() => setFreeCode('show collections')} size="sm" variant="outline">
              show collections
            </Button>
          </div>
          {freeResult && (
            <div className="space-y-1.5">
              <div className="text-xs font-mono text-muted-foreground">
                {freeResult.ok ? freeResult.meta : `Error: ${freeResult.error}`}
              </div>
              {freeResult.ok && (
                <pre className="rounded-lg border bg-muted/40 p-3 text-xs font-mono max-h-80 overflow-auto">
                  {JSON.stringify(freeResult.output, null, 2)}
                </pre>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
