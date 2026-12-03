'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { Database, QueryExecResult } from 'sql.js'
import {
  Database as DbIcon,
  Play,
  CheckCircle2,
  XCircle,
  Lightbulb,
  Eye,
  ChevronLeft,
  Loader2,
  Trophy,
  Terminal,
  Table2,
  RefreshCw,
  Search,
  CircleCheck,
  Star,
  Clock,
  Calendar,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { difficultyStyle, getLocalDateString, getYesterdayDateString, formatRelativeReviewed } from './helpers'
import {
  SQL_CATEGORIES,
  SQL_LAB_SCHEMA,
  SQL_LAB_SEED,
  SQL_LAB_TABLES,
  SQL_PROBLEMS,
  type SqlProblem,
} from '@/lib/sqlLab'

type Phase = 'list' | 'problem'
type View = 'problems' | 'schema' | 'free'
type RunOutcome = {
  columns: string[]
  rows: (string | number | null)[][]
  error?: string
  ms?: number
}

type CheckOutcome = {
  status: 'correct' | 'wrong' | 'error'
  message: string
  userRows?: number
  expectedRows?: number
}

const STORAGE_KEY = 'prepup-sql-solutions'
const SOLVED_KEY = 'prepup-sql-solved'
const STARRED_KEY = 'prepup-sql-starred'
const SOLVED_DETAILS_KEY = 'prepup-sql-solved-details'

/** normalize a cell for comparison: numbers rounded to 4dp, strings trimmed */
function normCell(v: unknown): string {
  if (v === null || v === undefined) return '\u0000null'
  if (typeof v === 'number') return String(Math.round(v * 10000) / 10000)
  const s = String(v).trim()
  // numeric strings compare numerically
  if (s !== '' && !isNaN(Number(s))) return String(Math.round(Number(s) * 10000) / 10000)
  return s.toLowerCase()
}

function rowsEqual(
  a: (string | number | null)[][],
  b: (string | number | null)[][],
  ordered: boolean
) {
  if (a.length !== b.length) return false
  const ka = a.map((r) => r.map(normCell).join('\u0001'))
  const kb = b.map((r) => r.map(normCell).join('\u0001'))
  if (ordered) return ka.every((k, i) => k === kb[i])
  const sa = [...ka].sort()
  const sb = [...kb].sort()
  return sa.every((k, i) => k === sb[i])
}

function colsEqual(a: string[], b: string[]) {
  if (a.length !== b.length) return false
  return a.every((c, i) => c.trim().toLowerCase() === b[i].trim().toLowerCase())
}

export default function SqlPlayground({ onSolved }: { onSolved?: () => void }) {
  const [db, setDb] = useState<Database | null>(null)
  const [engineError, setEngineError] = useState('')
  const [view, setView] = useState<View>('problems')
  const [phase, setPhase] = useState<Phase>('list')
  const [current, setCurrent] = useState<SqlProblem | null>(null)
  const [code, setCode] = useState('')
  const [result, setResult] = useState<RunOutcome | null>(null)
  const [check, setCheck] = useState<CheckOutcome | null>(null)
  const [showHint, setShowHint] = useState(false)
  const [showSolution, setShowSolution] = useState(false)
  const [showInlineSchema, setShowInlineSchema] = useState(false)
  const [busy, setBusy] = useState(false)
  const [category, setCategory] = useState<string>('all')
  const [difficulty, setDifficulty] = useState<string>('all')
  const [search, setSearch] = useState('')
  const [solved, setSolved] = useState<Set<string>>(new Set())
  const [solvedDetails, setSolvedDetails] = useState<Record<string, { solvedAt: string }>>({})
  const [starred, setStarred] = useState<Set<string>>(new Set())
  const [statusFilter, setStatusFilter] = useState<'all' | 'unsolved' | 'solved' | 'starred'>('all')
  const [timeFilter, setTimeFilter] = useState<'all' | 'today' | 'yesterday' | 'week'>('all')
  const [sqlPage, setSqlPage] = useState(1)
  const SQL_PAGE_SIZE = 20
  const [freeCode, setFreeCode] = useState('SELECT * FROM departments;')
  const [freeResult, setFreeResult] = useState<RunOutcome | null>(null)
  const [toast, setToast] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  // ---------- engine ----------
  const buildDb = useCallback(async () => {
    const initSqlJs = (await import('sql.js')).default
    const SQL = await initSqlJs({ locateFile: () => '/sql-wasm.wasm' })
    const fresh = new SQL.Database()
    fresh.run(SQL_LAB_SCHEMA)
    fresh.run(SQL_LAB_SEED)
    return fresh
  }, [])

  useEffect(() => {
    let alive = true
    ;(async () => {
      try {
        const d = await buildDb()
        if (alive) setDb(d)
      } catch (e) {
        console.error(e)
        if (alive) setEngineError('Could not load the SQL engine. Please refresh the page.')
      }
    })()
    return () => {
      alive = false
    }
  }, [buildDb])

  // ---------- progress & starred ----------
  useEffect(() => {
    try {
      const local = JSON.parse(localStorage.getItem(SOLVED_KEY) || '[]')
      setSolved(new Set(Array.isArray(local) ? local : []))
      const localStarred = JSON.parse(localStorage.getItem(STARRED_KEY) || '[]')
      setStarred(new Set(Array.isArray(localStarred) ? localStarred : []))
      const localDetails = JSON.parse(localStorage.getItem(SOLVED_DETAILS_KEY) || '{}')
      if (localDetails && typeof localDetails === 'object') {
        setSolvedDetails(localDetails)
      }
    } catch {
      /* ignore */
    }
    fetch('/api/sql-lab')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.solved) {
          setSolved(new Set(data.solved))
          localStorage.setItem(SOLVED_KEY, JSON.stringify(data.solved))
        }
        if (data?.starred) {
          setStarred(new Set(data.starred))
          localStorage.setItem(STARRED_KEY, JSON.stringify(data.starred))
        }
        if (data?.solvedDetails) {
          setSolvedDetails(data.solvedDetails)
          localStorage.setItem(SOLVED_DETAILS_KEY, JSON.stringify(data.solvedDetails))
        }
      })
      .catch(() => {})
  }, [])

  const toggleStar = async (problemId: string, e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation()
      e.preventDefault()
    }
    const next = new Set(starred)
    let isNowStarred = false
    if (next.has(problemId)) {
      next.delete(problemId)
      isNowStarred = false
    } else {
      next.add(problemId)
      isNowStarred = true
    }
    setStarred(next)
    localStorage.setItem(STARRED_KEY, JSON.stringify([...next]))
    flashToast(isNowStarred ? '★ Starred SQL problem' : '☆ Removed from starred')

    try {
      await fetch('/api/sql-lab', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'toggle-star', problemId }),
      })
    } catch {
      /* offline */
    }
  }

  // restore per-problem draft code
  useEffect(() => {
    if (!current) return
    setShowHint(false)
    setShowSolution(false)
    setCheck(null)
    setResult(null)
    try {
      const drafts = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')
      setCode(drafts[current.id] ?? '-- write your query here\n')
    } catch {
      setCode('-- write your query here\n')
    }
    setTimeout(() => textareaRef.current?.focus(), 100)
  }, [current])

  const saveDraft = (id: string, text: string) => {
    try {
      const drafts = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')
      drafts[id] = text
      localStorage.setItem(STORAGE_KEY, JSON.stringify(drafts))
    } catch {
      /* ignore */
    }
  }

  const flashToast = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(''), 2600)
  }

  // ---------- running ----------
  const runQuery = (sql: string): RunOutcome => {
    if (!db) return { columns: [], rows: [], error: 'Engine still loading…' }
    const t0 = performance.now()
    try {
      const res = db.exec(sql)
      const last: QueryExecResult | undefined = res[res.length - 1]
      if (!last) return { columns: [], rows: [], ms: Math.round(performance.now() - t0) }
      return {
        columns: last.columns,
        rows: last.values as (string | number | null)[][],
        ms: Math.round(performance.now() - t0),
      }
    } catch (e) {
      return {
        columns: [],
        rows: [],
        error: (e as Error).message.replace(/^SQL error:?\s*/i, ''),
        ms: Math.round(performance.now() - t0),
      }
    }
  }

  const handleRun = () => {
    if (!current) return
    setCheck(null)
    setShowSolution(false)
    const out = runQuery(code)
    setResult(out)
    saveDraft(current.id, code)
  }

  const handleCheck = async () => {
    if (!current || !db || busy) return
    setBusy(true)
    setCheck(null)
    try {
      const mine = runQuery(code)
      if (mine.error) {
        setCheck({ status: 'error', message: `Your query has an error: ${mine.error}` })
        return
      }
      if (mine.columns.length === 0) {
        setCheck({
          status: 'error',
          message: 'Your query returned no result set. Did you forget SELECT (e.g., only wrote UPDATE/INSERT)?',
        })
        return
      }
      setResult(mine)

      // run the canonical solution on a FRESH database (user queries may have mutated data)
      const fresh = await buildDb()
      const expected = (() => {
        try {
          const res = fresh.exec(current.solution)
          const last = res[res.length - 1]
          return {
            columns: last ? last.columns : [],
            rows: (last ? last.values : []) as (string | number | null)[][],
          }
        } catch (e) {
          return { columns: [], rows: [], error: (e as Error).message }
        } finally {
          fresh.close()
        }
      })()

      const colsOk = colsEqual(mine.columns, expected.columns)
      const rowsOk = rowsEqual(mine.rows, expected.rows, !!current.ordered)

      if (colsOk && rowsOk) {
        const firstTime = !solved.has(current.id)
        setCheck({
          status: 'correct',
          message: firstTime
            ? 'Correct! Problem solved — XP added to your profile.'
            : 'Correct! (You had already solved this one.)',
          userRows: mine.rows.length,
          expectedRows: expected.rows.length,
        })
        const nowIso = new Date().toISOString()
        setSolvedDetails((prev) => {
          const updated = { ...prev, [current.id]: { solvedAt: nowIso } }
          try {
            localStorage.setItem(SOLVED_DETAILS_KEY, JSON.stringify(updated))
          } catch {}
          return updated
        })
        if (firstTime) {
          const next = new Set(solved)
          next.add(current.id)
          setSolved(next)
          localStorage.setItem(SOLVED_KEY, JSON.stringify([...next]))
          try {
            const res = await fetch('/api/sql-lab', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ problemId: current.id, difficulty: current.difficulty }),
            })
            const data = res.ok ? await res.json() : null
            if (data?.xpGained) flashToast(`+${data.xpGained} XP earned!`)
            if (data?.solvedDetails) {
              setSolvedDetails(data.solvedDetails)
              localStorage.setItem(SOLVED_DETAILS_KEY, JSON.stringify(data.solvedDetails))
            }
            onSolved?.()
          } catch {
            /* offline: still mark local */
          }
        }
      } else if (!colsOk) {
        setCheck({
          status: 'wrong',
          message: `Columns do not match. Expected ${expected.columns.length} column(s) [${expected.columns.join(
            ', '
          )}] but yours returned [${mine.columns.join(', ')}].`,
          userRows: mine.rows.length,
          expectedRows: expected.rows.length,
        })
      } else {
        setCheck({
          status: 'wrong',
          message:
            mine.rows.length !== expected.rows.length
              ? `Row count mismatch: expected ${expected.rows.length} row(s), yours returned ${mine.rows.length}.`
              : current.ordered
                ? 'Right rows, wrong ORDER. This problem requires a specific row order (ORDER BY).'
                : 'Row values do not match the expected result. Check your filters/joins.',
          userRows: mine.rows.length,
          expectedRows: expected.rows.length,
        })
      }
    } finally {
      setBusy(false)
    }
  }

  const resetDatabase = async () => {
    setBusy(true)
    try {
      const fresh = await buildDb()
      db?.close()
      setDb(fresh)
      flashToast('Database reset to the original sample data.')
    } catch {
      flashToast('Could not reset the database.')
    } finally {
      setBusy(false)
    }
  }

  // ---------- filters ----------
  useEffect(() => {
    setSqlPage(1)
  }, [category, difficulty, statusFilter, timeFilter, search])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    const todayStr = getLocalDateString(new Date())
    const yestStr = getYesterdayDateString()
    const now = new Date()

    return SQL_PROBLEMS.filter((p) => {
      if (category !== 'all' && p.category !== category) return false
      if (difficulty !== 'all' && p.difficulty !== difficulty) return false

      // Status filter: all, unsolved (exclude solved), solved, starred
      if (statusFilter === 'unsolved' && solved.has(p.id)) return false
      if (statusFilter === 'solved' && !solved.has(p.id)) return false
      if (statusFilter === 'starred' && !starred.has(p.id)) return false

      // Time filter (when problem was solved)
      if (timeFilter !== 'all') {
        const detail = solvedDetails[p.id]
        if (!detail?.solvedAt) return false
        const solveDate = new Date(detail.solvedAt)
        if (isNaN(solveDate.getTime())) return false

        const solveLocalDate = getLocalDateString(solveDate)
        if (timeFilter === 'today') {
          if (solveLocalDate !== todayStr) return false
        } else if (timeFilter === 'yesterday') {
          if (solveLocalDate !== yestStr) return false
        } else if (timeFilter === 'week') {
          const diffDays = (now.getTime() - solveDate.getTime()) / (1000 * 60 * 60 * 24)
          if (diffDays < 0 || diffDays > 7) return false
        }
      }

      if (q && !p.title.toLowerCase().includes(q) && !p.prompt.toLowerCase().includes(q)) {
        return false
      }

      return true
    })
  }, [category, difficulty, statusFilter, timeFilter, starred, solved, solvedDetails, search])

  const totalSqlPages = Math.max(1, Math.ceil(filtered.length / SQL_PAGE_SIZE))
  const paginatedProblems = useMemo(() => {
    const start = (sqlPage - 1) * SQL_PAGE_SIZE
    return filtered.slice(start, start + SQL_PAGE_SIZE)
  }, [filtered, sqlPage])

  const solvedInView = useMemo(
    () => filtered.filter((p) => solved.has(p.id)).length,
    [filtered, solved]
  )
  const progressPct = SQL_PROBLEMS.length
    ? Math.round((solved.size / SQL_PROBLEMS.length) * 100)
    : 0

  if (engineError) {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 dark:border-rose-900 dark:bg-rose-950/40 p-4 text-sm text-rose-700 dark:text-rose-300">
        {engineError}
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {toast && (
        <div className="fixed bottom-20 sm:bottom-6 left-1/2 -translate-x-1/2 z-50 rounded-full bg-emerald-600 text-white text-sm font-semibold px-4 py-2 shadow-lg">
          {toast}
        </div>
      )}

      {/* header */}
      <div className="flex flex-col gap-3">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div>
            <h2 className="text-lg font-bold flex items-center gap-2">
              <DbIcon className="h-5 w-5 text-teal-600" />
              SQL Practice Lab
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Write real queries on a live in-browser database — 66 problems from SELECT basics to
              window functions, checked instantly.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1 rounded-full bg-teal-100 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300 font-semibold px-2.5 py-1">
              <CircleCheck className="h-3.5 w-3.5" />
              {solved.size}/{SQL_PROBLEMS.length} solved
            </span>
            {solved.size > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 font-semibold px-2.5 py-1">
                <Trophy className="h-3.5 w-3.5" />
                {progressPct}%
              </span>
            )}
          </div>
        </div>
        <div className="h-1.5 rounded-full bg-muted overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-teal-500 to-emerald-500 transition-all"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <div className="inline-flex rounded-lg border bg-muted/50 p-1 gap-1 w-fit">
          {(
            [
              ['problems', 'Problems', CircleCheck],
              ['schema', 'Schema', Table2],
              ['free', 'Free SQL', Terminal],
            ] as const
          ).map(([k, label, Icon]) => (
            <button
              key={k}
              onClick={() => setView(k)}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors ${
                view === k
                  ? 'bg-background shadow-sm border'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {!db && (
        <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground py-10">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading SQL engine…
        </div>
      )}

      {/* ============ PROBLEMS VIEW ============ */}
      {db && view === 'problems' && (
        <>
          {phase === 'list' && (
            <div className="space-y-3">
              {/* filters */}
              <div className="flex flex-col gap-2">
                <div className="relative">
                  <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search problems…"
                    className="pl-9"
                  />
                </div>
                <div className="flex gap-1.5 flex-wrap">
                  <button
                    onClick={() => setCategory('all')}
                    className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                      category === 'all'
                        ? 'bg-teal-600 text-white border-teal-600'
                        : 'bg-background hover:bg-muted'
                    }`}
                  >
                    All
                  </button>
                  {SQL_CATEGORIES.map((c) => (
                    <button
                      key={c}
                      onClick={() => setCategory(c)}
                      className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                        category === c
                          ? 'bg-teal-600 text-white border-teal-600'
                          : 'bg-background hover:bg-muted'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
                <div className="flex gap-1.5 flex-wrap items-center">
                  <span className="text-xs font-medium text-muted-foreground mr-0.5">Level:</span>
                  {['all', 'EASY', 'MEDIUM', 'HARD'].map((d) => (
                    <button
                      key={d}
                      onClick={() => setDifficulty(d)}
                      className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors ${
                        difficulty === d
                          ? 'bg-foreground text-background border-foreground'
                          : 'bg-background hover:bg-muted'
                      }`}
                    >
                      {d === 'all' ? 'Any level' : d}
                    </button>
                  ))}
                  <span className="text-xs text-muted-foreground ml-auto">
                    {solvedInView}/{filtered.length} shown ({solved.size}/{SQL_PROBLEMS.length} total solved)
                  </span>
                </div>

                {/* Status & Solved Date Filters */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1 border-t border-border/50">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-xs font-medium text-muted-foreground mr-0.5">Status:</span>
                    <button
                      onClick={() => setStatusFilter('all')}
                      className={`rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors ${
                        statusFilter === 'all'
                          ? 'bg-foreground text-background border-foreground'
                          : 'bg-background hover:bg-muted'
                      }`}
                    >
                      All
                    </button>
                    <button
                      onClick={() => setStatusFilter(statusFilter === 'unsolved' ? 'all' : 'unsolved')}
                      className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors flex items-center gap-1 ${
                        statusFilter === 'unsolved'
                          ? 'bg-rose-600 text-white border-rose-600 shadow-sm'
                          : 'bg-background hover:bg-muted text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-900/50'
                      }`}
                    >
                      <span>🚫 Exclude Solved (Unsolved)</span>
                    </button>
                    <button
                      onClick={() => setStatusFilter(statusFilter === 'solved' ? 'all' : 'solved')}
                      className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors flex items-center gap-1 ${
                        statusFilter === 'solved'
                          ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                          : 'bg-background hover:bg-muted text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900/50'
                      }`}
                    >
                      <CircleCheck className="h-3 w-3" />
                      <span>Solved ({solved.size})</span>
                    </button>
                    <button
                      onClick={() => setStatusFilter(statusFilter === 'starred' ? 'all' : 'starred')}
                      className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors flex items-center gap-1 ${
                        statusFilter === 'starred'
                          ? 'bg-amber-500 text-white border-amber-500 shadow-sm'
                          : 'bg-background hover:bg-muted text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-900/50'
                      }`}
                    >
                      <Star
                        className={`h-3 w-3 ${
                          statusFilter === 'starred' ? 'fill-white text-white' : 'fill-amber-400 text-amber-500'
                        }`}
                      />
                      <span>Starred {starred.size > 0 ? `(${starred.size})` : ''}</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                      <Clock className="h-3 w-3" /> Solved:
                    </span>
                    {(
                      [
                        ['all', 'All time'],
                        ['today', '⚡ Today'],
                        ['yesterday', '⏪ Yesterday'],
                        ['week', '📆 Last 7 Days'],
                      ] as const
                    ).map(([tf, label]) => (
                      <button
                        key={tf}
                        onClick={() => setTimeFilter(timeFilter === tf ? 'all' : tf)}
                        className={`rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors ${
                          timeFilter === tf
                            ? 'bg-teal-600 text-white border-teal-600 shadow-sm'
                            : 'bg-background hover:bg-muted text-muted-foreground'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                    {(category !== 'all' || difficulty !== 'all' || statusFilter !== 'all' || timeFilter !== 'all' || search) && (
                      <button
                        onClick={() => {
                          setCategory('all')
                          setDifficulty('all')
                          setStatusFilter('all')
                          setTimeFilter('all')
                          setSearch('')
                        }}
                        className="text-[11px] text-muted-foreground underline hover:text-foreground ml-1"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* list */}
              <div className="grid gap-2">
                {paginatedProblems.map((p) => (
                  <div
                    key={p.id}
                    onClick={() => {
                      setCurrent(p)
                      setPhase('problem')
                    }}
                    className="group flex items-center gap-3 rounded-xl border bg-card px-4 py-3 text-left hover:border-teal-400/60 hover:shadow-sm transition-all cursor-pointer"
                  >
                    {solved.has(p.id) ? (
                      <CircleCheck className="h-5 w-5 shrink-0 text-emerald-500" />
                    ) : (
                      <span className="h-5 w-5 shrink-0 rounded-full border-2 border-dashed border-muted-foreground/40 group-hover:border-teal-400" />
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-sm">{p.title}</span>
                        <span
                          className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${difficultyStyle[p.difficulty]}`}
                        >
                          {p.difficulty}
                        </span>
                        {solved.has(p.id) && solvedDetails[p.id]?.solvedAt && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/50 px-1.5 py-0.5 rounded">
                            <Clock className="h-3 w-3" />
                            Solved: {formatRelativeReviewed(solvedDetails[p.id].solvedAt)}
                          </span>
                        )}
                      </span>
                      <span className="block text-xs text-muted-foreground truncate mt-0.5">
                        {p.category} — {p.prompt.slice(0, 90)}
                        {p.prompt.length > 90 ? '…' : ''}
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={(e) => toggleStar(p.id, e)}
                      title={starred.has(p.id) ? 'Remove star' : 'Star this SQL question'}
                      className="p-1.5 rounded-lg text-muted-foreground hover:text-amber-500 hover:bg-muted transition-colors shrink-0"
                    >
                      <Star
                        className={`h-4 w-4 ${
                          starred.has(p.id)
                            ? 'fill-amber-400 text-amber-500'
                            : 'text-muted-foreground/30 hover:text-amber-400'
                        }`}
                      />
                    </button>
                    <ChevronLeft className="h-4 w-4 rotate-180 text-muted-foreground shrink-0" />
                  </div>
                ))}
                {filtered.length === 0 && (
                  <div className="rounded-xl border border-dashed p-8 text-center">
                    <p className="text-sm font-medium text-muted-foreground">
                      {statusFilter === 'starred'
                        ? 'No starred SQL questions yet. Click the star icon on any question to add it here.'
                        : statusFilter === 'unsolved'
                          ? 'Great job! No unsolved questions match these filters.'
                          : timeFilter !== 'all'
                            ? `No questions found that were solved ${timeFilter === 'today' ? 'today' : timeFilter === 'yesterday' ? 'yesterday' : 'in the last 7 days'}.`
                            : 'No SQL problems match your selected filters.'}
                    </p>
                    <Button
                      variant="outline"
                      size="sm"
                      className="mt-3 text-xs"
                      onClick={() => {
                        setCategory('all')
                        setDifficulty('all')
                        setStatusFilter('all')
                        setTimeFilter('all')
                        setSearch('')
                      }}
                    >
                      Reset Filters
                    </Button>
                  </div>
                )}
              </div>

              {/* Pagination controls for SQL problems */}
              {totalSqlPages > 1 && (
                <div className="flex items-center justify-between pt-2 text-xs text-muted-foreground">
                  <span>
                    Showing {(sqlPage - 1) * SQL_PAGE_SIZE + 1}–{Math.min(sqlPage * SQL_PAGE_SIZE, filtered.length)} of {filtered.length} problems
                  </span>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSqlPage((p) => Math.max(1, p - 1))}
                      disabled={sqlPage <= 1}
                      className="h-7 px-2 text-xs"
                    >
                      Prev
                    </Button>
                    <span className="px-2 font-medium text-foreground">
                      {sqlPage} / {totalSqlPages}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSqlPage((p) => Math.min(totalSqlPages, p + 1))}
                      disabled={sqlPage >= totalSqlPages}
                      className="h-7 px-2 text-xs"
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}

          {phase === 'problem' && current && (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <button
                  onClick={() => setPhase('list')}
                  className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
                >
                  <ChevronLeft className="h-4 w-4" />
                  All problems
                </button>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => toggleStar(current.id)}
                    title={starred.has(current.id) ? 'Remove star' : 'Star this question'}
                    className="inline-flex items-center gap-1.5 text-xs border rounded-lg px-2.5 py-1 hover:bg-muted transition-colors font-medium"
                  >
                    <Star
                      className={`h-3.5 w-3.5 ${
                        starred.has(current.id)
                          ? 'fill-amber-400 text-amber-500'
                          : 'text-muted-foreground'
                      }`}
                    />
                    <span>{starred.has(current.id) ? 'Starred' : 'Star Problem'}</span>
                  </button>
                  {solved.has(current.id) && (
                    <Badge className="bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border-0">
                      <CircleCheck className="h-3 w-3 mr-1" /> Solved
                    </Badge>
                  )}
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded ${difficultyStyle[current.difficulty]}`}
                  >
                    {current.difficulty}
                  </span>
                </div>
              </div>

              {/* prompt */}
              <div className="rounded-xl border bg-card p-4">
                <p className="text-xs text-muted-foreground mb-1">{current.category}</p>
                <h3 className="font-bold">{current.title}</h3>
                <p className="text-sm mt-1.5 leading-relaxed">{current.prompt}</p>
                {current.ordered && (
                  <p className="text-xs mt-2 text-amber-700 dark:text-amber-400">
                    Note: the row ORDER of your result must match.
                  </p>
                )}
              </div>

              {/* editor */}
              <div className="rounded-xl overflow-hidden border">
                <div className="flex items-center justify-between bg-zinc-900 px-4 py-2 border-b border-zinc-700/50">
                  <span className="text-xs font-medium text-emerald-400 uppercase tracking-wider">
                    sql
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={resetDatabase}
                      title="Restore original sample data"
                      className="inline-flex items-center gap-1 text-xs text-zinc-400 hover:text-emerald-400 transition-colors"
                    >
                      <RefreshCw className="h-3 w-3" /> Reset DB
                    </button>
                  </div>
                </div>
                <textarea
                  ref={textareaRef}
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  onKeyDown={(e) => {
                    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                      e.preventDefault()
                      handleRun()
                    }
                  }}
                  spellCheck={false}
                  rows={Math.min(12, Math.max(5, code.split('\n').length + 1))}
                  className="w-full bg-zinc-950 text-emerald-100 font-mono text-sm p-4 outline-none resize-y leading-relaxed"
                  placeholder="SELECT * FROM employees;"
                />
              </div>

              {/* actions */}
              <div className="flex flex-wrap gap-2">
                <Button onClick={handleRun} size="sm" className="bg-teal-600 hover:bg-teal-700">
                  <Play className="h-4 w-4 mr-1" /> Run
                  <span className="hidden sm:inline text-[10px] opacity-70 ml-1">Ctrl+↵</span>
                </Button>
                <Button
                  onClick={handleCheck}
                  size="sm"
                  disabled={busy}
                  className="bg-emerald-600 hover:bg-emerald-700"
                >
                  {busy ? (
                    <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4 mr-1" />
                  )}
                  Check Answer
                </Button>
                <Button
                  onClick={() => setShowHint((s) => !s)}
                  size="sm"
                  variant="outline"
                  className="bg-amber-50 border-amber-300 text-amber-800 hover:bg-amber-100 dark:bg-amber-950/30 dark:border-amber-800 dark:text-amber-300 dark:hover:bg-amber-950/50"
                >
                  <Lightbulb className="h-4 w-4 mr-1" /> Hint
                </Button>
                <Button
                  onClick={() => setShowSolution((s) => !s)}
                  size="sm"
                  variant="outline"
                >
                  <Eye className="h-4 w-4 mr-1" /> {showSolution ? 'Hide' : 'Show'} Solution
                </Button>
                <Button
                  onClick={() => setShowInlineSchema((s) => !s)}
                  size="sm"
                  variant={showInlineSchema ? 'secondary' : 'outline'}
                  className={showInlineSchema ? 'border-teal-500/50 bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-300' : ''}
                >
                  <Table2 className="h-4 w-4 mr-1 text-teal-600" /> {showInlineSchema ? 'Hide Schema' : 'Schema'}
                </Button>
              </div>

              {showInlineSchema && db && (
                <div className="rounded-xl border border-teal-200 dark:border-teal-900/60 bg-muted/20 p-3 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-teal-700 dark:text-teal-300 flex items-center gap-1.5">
                      <Table2 className="h-3.5 w-3.5" /> Database Schema & Sample Rows
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowInlineSchema(false)}
                      className="text-xs text-muted-foreground hover:text-foreground"
                    >
                      Close
                    </button>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2 max-h-[420px] overflow-y-auto pr-1">
                    {SQL_LAB_TABLES.map((t) => {
                      const info = db.exec(`PRAGMA table_info(${t})`)
                      const cols =
                        info.length > 0
                          ? (info[0].values as (string | number)[][]).map((r) => ({
                              name: String(r[1]),
                              type: String(r[2]),
                            }))
                          : []
                      const sample = (() => {
                        try {
                          const r = db.exec(`SELECT * FROM ${t} LIMIT 3`)
                          return r.length ? r[0] : null
                        } catch {
                          return null
                        }
                      })()
                      return (
                        <div key={t} className="rounded-xl border bg-card overflow-hidden">
                          <div className="px-3 py-2 border-b bg-muted/50 flex items-center gap-2">
                            <Table2 className="h-3.5 w-3.5 text-teal-600" />
                            <span className="font-mono font-semibold text-xs">{t}</span>
                          </div>
                          <div className="p-2.5 space-y-1">
                            {cols.map((c) => (
                              <div key={c.name} className="flex items-center justify-between text-xs">
                                <span className="font-mono">{c.name}</span>
                                <span className="text-muted-foreground font-mono text-[10px]">{c.type}</span>
                              </div>
                            ))}
                          </div>
                          {sample && sample.values.length > 0 && (
                            <div className="border-t">
                              <p className="px-3 pt-1.5 text-[10px] uppercase tracking-wide text-muted-foreground font-semibold">
                                first rows
                              </p>
                              <ResultTable outcome={{ columns: sample.columns, rows: sample.values as (string | number | null)[][] }} compact />
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}

              {showHint && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 dark:border-amber-900 dark:bg-amber-950/30 p-3 text-sm text-amber-900 dark:text-amber-200">
                  <Lightbulb className="h-4 w-4 inline mr-1.5" />
                  {current.hint}
                </div>
              )}

              {showSolution && (
                <div className="rounded-xl border bg-card overflow-hidden">
                  <div className="bg-zinc-900 px-4 py-2 text-xs font-medium text-emerald-400 uppercase tracking-wider border-b border-zinc-700/50">
                    solution
                  </div>
                  <pre className="p-4 text-xs sm:text-sm font-mono whitespace-pre overflow-x-auto leading-relaxed">
                    {current.solution}
                  </pre>
                  <div className="px-4 pb-3">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setCode(current.solution)}
                      className="text-xs"
                    >
                      Load into editor
                    </Button>
                  </div>
                </div>
              )}

              {/* check result */}
              {check && (
                <div
                  className={`rounded-xl border p-3.5 text-sm ${
                    check.status === 'correct'
                      ? 'border-emerald-300 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300'
                      : 'border-rose-300 bg-rose-50 dark:border-rose-900 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300'
                  }`}
                >
                  <div className="flex items-start gap-2 font-semibold">
                    {check.status === 'correct' ? (
                      <CheckCircle2 className="h-5 w-5 shrink-0" />
                    ) : (
                      <XCircle className="h-5 w-5 shrink-0" />
                    )}
                    <span>{check.message}</span>
                  </div>
                </div>
              )}

              {/* run result */}
              {result && (
                <ResultTable outcome={result} title="Your result" />
              )}
              {result?.error && (
                <p className="text-xs text-rose-600 dark:text-rose-400">
                  SQL error: {result.error}
                </p>
              )}
            </div>
          )}
        </>
      )}

      {/* ============ SCHEMA VIEW ============ */}
      {db && view === 'schema' && (
        <div className="grid gap-3 sm:grid-cols-2">
          {SQL_LAB_TABLES.map((t) => {
            const info = db.exec(`PRAGMA table_info(${t})`)
            const cols =
              info.length > 0
                ? (info[0].values as (string | number)[][]).map((r) => ({
                    name: String(r[1]),
                    type: String(r[2]),
                  }))
                : []
            const sample = (() => {
              try {
                const r = db.exec(`SELECT * FROM ${t} LIMIT 3`)
                return r.length ? r[0] : null
              } catch {
                return null
              }
            })()
            return (
              <div key={t} className="rounded-xl border bg-card overflow-hidden">
                <div className="px-4 py-2.5 border-b bg-muted/50 flex items-center gap-2">
                  <Table2 className="h-4 w-4 text-teal-600" />
                  <span className="font-mono font-semibold text-sm">{t}</span>
                </div>
                <div className="p-3 space-y-1">
                  {cols.map((c) => (
                    <div key={c.name} className="flex items-center justify-between text-xs">
                      <span className="font-mono">{c.name}</span>
                      <span className="text-muted-foreground font-mono text-[10px]">{c.type}</span>
                    </div>
                  ))}
                </div>
                {sample && sample.values.length > 0 && (
                  <div className="border-t">
                    <p className="px-3 pt-2 text-[10px] uppercase tracking-wide text-muted-foreground font-semibold">
                      first rows
                    </p>
                    <ResultTable outcome={{ columns: sample.columns, rows: sample.values as (string | number | null)[][] }} compact />
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* ============ FREE SQL VIEW ============ */}
      {db && view === 'free' && (
        <div className="space-y-3">
          <p className="text-xs text-muted-foreground">
            Scratchpad — run any SQLite query on the same database. Broke something? Reset below.
          </p>
          <div className="rounded-xl overflow-hidden border">
            <div className="flex items-center justify-between bg-zinc-900 px-4 py-2 border-b border-zinc-700/50">
              <span className="text-xs font-medium text-emerald-400 uppercase tracking-wider">
                sql
              </span>
              <button
                onClick={resetDatabase}
                className="inline-flex items-center gap-1 text-xs text-zinc-400 hover:text-emerald-400 transition-colors"
              >
                <RefreshCw className="h-3 w-3" /> Reset DB
              </button>
            </div>
            <textarea
              value={freeCode}
              onChange={(e) => setFreeCode(e.target.value)}
              onKeyDown={(e) => {
                if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                  e.preventDefault()
                  setFreeResult(runQuery(freeCode))
                }
              }}
              spellCheck={false}
              rows={8}
              className="w-full bg-zinc-950 text-emerald-100 font-mono text-sm p-4 outline-none resize-y leading-relaxed"
            />
          </div>
          <div className="flex gap-2">
            <Button
              size="sm"
              className="bg-teal-600 hover:bg-teal-700"
              onClick={() => setFreeResult(runQuery(freeCode))}
            >
              <Play className="h-4 w-4 mr-1" /> Run
              <span className="hidden sm:inline text-[10px] opacity-70 ml-1">Ctrl+↵</span>
            </Button>
            <Button size="sm" variant="outline" onClick={resetDatabase}>
              <RefreshCw className="h-4 w-4 mr-1" /> Reset DB
            </Button>
          </div>
          {freeResult && <ResultTable outcome={freeResult} title="Result" />}
          {freeResult?.error && (
            <p className="text-xs text-rose-600 dark:text-rose-400">SQL error: {freeResult.error}</p>
          )}
        </div>
      )}
    </div>
  )
}

function ResultTable({
  outcome,
  title,
  compact,
}: {
  outcome: RunOutcome
  title?: string
  compact?: boolean
}) {
  if (outcome.error) return null
  return (
    <div className={`rounded-xl border bg-card overflow-hidden ${compact ? 'text-xs' : ''}`}>
      {title && (
        <div className="px-4 py-2 border-b bg-muted/50 text-xs font-semibold text-muted-foreground flex items-center justify-between">
          <span>{title}</span>
          <span>
            {outcome.rows.length} row{outcome.rows.length === 1 ? '' : 's'}
            {outcome.ms !== undefined ? ` · ${outcome.ms} ms` : ''}
          </span>
        </div>
      )}
      <div className="overflow-x-auto">
        <table className="w-full text-xs sm:text-sm">
          <thead>
            <tr className="border-b bg-muted/30">
              {outcome.columns.map((c, i) => (
                <th
                  key={i}
                  className="text-left font-mono font-semibold px-3 py-2 whitespace-nowrap"
                >
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {outcome.rows.slice(0, 100).map((r, ri) => (
              <tr key={ri} className="border-b last:border-0 hover:bg-muted/20">
                {r.map((cell, ci) => (
                  <td key={ci} className="px-3 py-1.5 font-mono whitespace-nowrap max-w-[260px] truncate">
                    {cell === null ? (
                      <span className="text-muted-foreground italic">NULL</span>
                    ) : (
                      String(cell)
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {outcome.rows.length > 100 && (
        <p className="px-3 py-2 text-[10px] text-muted-foreground border-t">
          Showing first 100 of {outcome.rows.length} rows
        </p>
      )}
      {outcome.rows.length === 0 && (
        <p className="px-3 py-3 text-xs text-muted-foreground">
          Query ran successfully — 0 rows returned.
        </p>
      )}
    </div>
  )
}
