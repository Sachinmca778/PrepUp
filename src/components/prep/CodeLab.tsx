'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Code2, Play, Send, CheckCircle2, XCircle, Loader2, Lightbulb, Search,
  Trophy, ChevronRight, RotateCcw, Terminal,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { useToast } from '@/hooks/use-toast'
import { readSessionCache, writeSessionCache } from '@/lib/client-cache'

type Problem = {
  id: number
  slug: string
  title: string
  difficulty: string
  topicTag: string
  statement: string
  examples: { input: string; output: string; explanation?: string }[]
  constraints: string
  hint: string
  functionName: string
  starterJs: string
  starterPy: string
  starterJava: string
  lcNum?: number | null
  xp: number
}

type SolveRow = { problemId: number; language: string; solvedAt: string }

type SubmitResult = {
  ok: boolean
  passed: number
  total: number
  timeMs: number
  results: { index: number; passed: boolean; expected: string; got: string; error?: string }[]
  stdout?: string
  stderr?: string
  timedOut?: boolean
  xpGained?: number
  level?: { level: number; title: string } | null
}

type PracticeResult = {
  ok: boolean
  got?: string
  error?: string
  stdout?: string
  stderr?: string
  timedOut?: boolean
  timeMs: number
}

const DIFF_STYLE: Record<string, string> = {
  EASY: 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300',
  MEDIUM: 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300',
  HARD: 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300',
}

/** 'nums = [1,2], target = 9' → [[1,2], 9] */
function parseExampleArgs(input: string): unknown[] | null {
  try {
    const parts = input.split(/\s*,\s*(?=[A-Za-z_][A-Za-z0-9_]*\s*=)/)
    const args = parts.map((p) => JSON.parse(p.slice(p.indexOf('=') + 1).trim()))
    return args
  } catch {
    return null
  }
}

const LANGS = [
  { key: 'javascript', label: 'JavaScript' },
  { key: 'python', label: 'Python 3' },
  { key: 'java', label: 'Java' },
] as const
type Lang = (typeof LANGS)[number]['key']

export default function CodeLab({ initialTag, initialSlug }: { initialTag?: string; initialSlug?: string }) {
  const [problems, setProblems] = useState<Problem[]>([])
  const [solved, setSolved] = useState<Map<number, SolveRow>>(new Map())
  const [loading, setLoading] = useState(true)
  const [current, setCurrent] = useState<Problem | null>(null)
  const [language, setLanguage] = useState<Lang>('javascript')
  const [code, setCode] = useState('')
  const [difficultyFilter, setDifficultyFilter] = useState('ALL')
  const [tagFilter, setTagFilter] = useState(initialTag ?? 'ALL')
  const [search, setSearch] = useState('')
  const [argsText, setArgsText] = useState('')
  const [running, setRunning] = useState<'' | 'run' | 'submit'>('')
  const [practiceOut, setPracticeOut] = useState<PracticeResult | null>(null)
  const [submitOut, setSubmitOut] = useState<SubmitResult | null>(null)
  const [hintOpen, setHintOpen] = useState(false)
  const { toast } = useToast()
  const gutterRef = useRef<HTMLDivElement>(null)
  const areaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (initialTag) setTagFilter(initialTag)
  }, [initialTag])

  const load = useCallback(async () => {
    const cached = readSessionCache<{ problems?: Problem[]; solved?: SolveRow[] }>('prepup_cache_codelab')
    if (cached?.problems) {
      setProblems(cached.problems)
      const cm = new Map<number, SolveRow>()
      for (const s of cached.solved ?? []) cm.set(s.problemId, s)
      setSolved(cm)
      setLoading(false)
    }
    try {
      const res = await fetch('/api/code')
      if (!res.ok) throw new Error()
      const data = await res.json()
      setProblems(data.problems ?? [])
      const m = new Map<number, SolveRow>()
      for (const s of data.solved ?? []) m.set(s.problemId, s)
      setSolved(m)
      writeSessionCache('prepup_cache_codelab', { problems: data.problems ?? [], solved: data.solved ?? [] })
      // deep-link: auto-select the problem asked for (from a DSA question card)
      if (initialSlug) {
        const target = (data.problems ?? []).find((p: Problem) => p.slug === initialSlug)
        if (target) {
          setCurrent(target)
          setCode(target.starterJs || '')
          setPracticeOut(null)
          setSubmitOut(null)
          setHintOpen(false)
          const sample = target.examples[0] ? parseExampleArgs(target.examples[0].input) : null
          setArgsText(sample ? JSON.stringify(sample) : '')
          setSearch('')
          setDifficultyFilter('ALL')
          setTagFilter('ALL')
        }
      }
    } catch {
      toast({ title: 'Failed to load code problems', variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }, [toast, initialSlug])

  useEffect(() => {
    load()
  }, [load])

  const tags = useMemo(() => ['ALL', ...new Set(problems.map((p) => p.topicTag).filter(Boolean))], [problems])

  const filtered = useMemo(
    () =>
      problems.filter(
        (p) =>
          (difficultyFilter === 'ALL' || p.difficulty === difficultyFilter) &&
          (tagFilter === 'ALL' || p.topicTag === tagFilter) &&
          (!search.trim() || p.title.toLowerCase().includes(search.toLowerCase()))
      ),
    [problems, difficultyFilter, tagFilter, search]
  )

  const starterFor = (p: Problem, lang: Lang) => {
    if (lang === 'python') return p.starterPy
    if (lang === 'java') return p.starterJava || p.starterJs
    return p.starterJs
  }

  const selectProblem = (p: Problem) => {
    setCurrent(p)
    setCode(starterFor(p, language))
    setPracticeOut(null)
    setSubmitOut(null)
    setHintOpen(false)
    const sample = p.examples[0] ? parseExampleArgs(p.examples[0].input) : null
    setArgsText(sample ? JSON.stringify(sample) : '')
  }

  const switchLanguage = (lang: Lang) => {
    setLanguage(lang)
    if (current) setCode(starterFor(current, lang))
  }

  const parsedArgs = useCallback((): unknown[] | null => {
    if (!argsText.trim()) return []
    try {
      const v = JSON.parse(argsText)
      return Array.isArray(v) ? v : [v]
    } catch {
      return null
    }
  }, [argsText])

  const doRun = async () => {
    if (!current || running) return
    const args = parsedArgs()
    if (args === null) {
      toast({ title: 'Custom args ka JSON galat hai', description: 'e.g. [1,2,3] ya [[2,7,11,15], 9]', variant: 'destructive' })
      return
    }
    setRunning('run')
    setPracticeOut(null)
    setSubmitOut(null)
    try {
      const res = await fetch('/api/code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'practice', problemId: current.id, language, code, args }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data?.error ?? 'Run fail')
      setPracticeOut(data)
    } catch (e) {
      toast({ title: e instanceof Error ? e.message : 'Run fail', variant: 'destructive' })
    } finally {
      setRunning('')
    }
  }

  const doSubmit = async () => {
    if (!current || running) return
    setRunning('submit')
    setPracticeOut(null)
    setSubmitOut(null)
    try {
      const res = await fetch('/api/code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'submit', problemId: current.id, language, code }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data?.error ?? 'Submit fail')
      setSubmitOut(data)
      if (data.ok) {
        if (data.xpGained > 0) {
          toast({ title: `Solved! +${data.xpGained} XP 🎉`, description: `Level ${data.level?.level} — ${data.level?.title}` })
        } else {
          toast({ title: 'All tests passed! ✅', description: 'Pehle hi solve kiya hua hai' })
        }
        setSolved((prev) => {
          const next = new Map(prev)
          next.set(current.id, { problemId: current.id, language, solvedAt: new Date().toISOString() })
          return next
        })
      }
    } catch (e) {
      toast({ title: e instanceof Error ? e.message : 'Submit fail', variant: 'destructive' })
    } finally {
      setRunning('')
    }
  }

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault()
      const ta = e.currentTarget
      const s = ta.selectionStart
      const next = code.slice(0, s) + '  ' + code.slice(ta.selectionEnd)
      setCode(next)
      requestAnimationFrame(() => {
        ta.selectionStart = ta.selectionEnd = s + 2
      })
    }
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault()
      void doRun()
    }
  }

  const lineCount = useMemo(() => code.split('\n').length, [code])
  const solvedCount = problems.filter((p) => solved.has(p.id)).length

  return (
    <div className="space-y-4">
      {/* HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-indigo-700 text-white shadow-md">
            <Code2 className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-bold text-lg leading-tight">Code Lab</h2>
            <p className="text-xs text-muted-foreground">LeetCode-style practice — write code, run tests, and submit</p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <Badge className="bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-0">
            <CheckCircle2 className="h-3 w-3 mr-1" /> {solvedCount}/{problems.length} solved
          </Badge>
          <Badge variant="outline" className="font-semibold">
            <Trophy className="h-3 w-3 mr-1 text-amber-500" />
            {solvedCount > 0 ? `${solvedCount * 10}+ XP` : 'XP per solve'}
          </Badge>
        </div>
      </div>

      {loading ? (
        <div className="h-64 rounded-xl bg-muted animate-pulse" />
      ) : (
        <div className="grid lg:grid-cols-[280px_1fr] gap-4 items-start">
          {/* PROBLEM LIST */}
          <div className="rounded-2xl border bg-card overflow-hidden lg:sticky lg:top-24">
            <div className="p-2.5 space-y-2 border-b">
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search problems" className="h-8 pl-8 text-xs" />
              </div>
              <div className="flex flex-wrap gap-1">
                {['ALL', 'EASY', 'MEDIUM', 'HARD'].map((d) => (
                  <button
                    key={d}
                    onClick={() => setDifficultyFilter(d)}
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold transition-colors ${
                      difficultyFilter === d ? 'bg-foreground text-background' : 'bg-muted text-muted-foreground hover:bg-muted/70'
                    }`}
                  >
                    {d === 'ALL' ? 'All' : d[0] + d.slice(1).toLowerCase()}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-1">
                {tags.map((t) => (
                  <button
                    key={t}
                    onClick={() => setTagFilter(t)}
                    className={`rounded-full px-2 py-0.5 text-[10px] font-medium transition-colors ${
                      tagFilter === t ? 'bg-sky-600 text-white' : 'bg-muted text-muted-foreground hover:bg-muted/70'
                    }`}
                  >
                    {t === 'ALL' ? 'All topics' : t}
                  </button>
                ))}
              </div>
            </div>
            <div className="max-h-[420px] lg:max-h-[560px] overflow-y-auto">
              {filtered.length === 0 && <p className="p-4 text-xs text-muted-foreground text-center">Koi problem nahi mili</p>}
              {filtered.map((p) => {
                const isSolved = solved.has(p.id)
                const active = current?.id === p.id
                return (
                  <button
                    key={p.id}
                    onClick={() => selectProblem(p)}
                    className={`w-full text-left px-3 py-2.5 border-b flex items-center gap-2 transition-colors ${
                      active ? 'bg-sky-50 dark:bg-sky-950/40' : 'hover:bg-muted/50'
                    }`}
                  >
                    <span className={`h-2 w-2 rounded-full shrink-0 ${p.difficulty === 'EASY' ? 'bg-emerald-500' : p.difficulty === 'MEDIUM' ? 'bg-amber-500' : 'bg-rose-500'}`} />
                    <span className="min-w-0 flex-1">
                      <span className={`block text-[13px] font-medium truncate ${active ? 'text-sky-700 dark:text-sky-300' : ''}`}>{p.lcNum ? `LC ${p.lcNum} · ` : ''}{p.title}</span>
                      <span className="block text-[10px] text-muted-foreground truncate">{p.topicTag}</span>
                    </span>
                    {isSolved ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                    ) : (
                      <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/50 shrink-0" />
                    )}
                  </button>
                )
              })}
            </div>
          </div>

          {/* WORKSPACE */}
          {current ? (
            <div className="space-y-4 min-w-0">
              {/* STATEMENT */}
              <div className="rounded-2xl border bg-card p-4 space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-bold">{current.title}</h3>
                  {current.lcNum ? (
                    <Badge variant="outline" className="text-[10px] font-mono">LC {current.lcNum}</Badge>
                  ) : null}
                  <Badge className={`${DIFF_STYLE[current.difficulty]} border-0 text-[10px]`}>{current.difficulty}</Badge>
                  <Badge variant="outline" className="text-[10px]">{current.topicTag}</Badge>
                  {solved.has(current.id) && (
                    <Badge className="bg-emerald-600 text-white border-0 text-[10px]">
                      <CheckCircle2 className="h-3 w-3 mr-1" /> Solved
                    </Badge>
                  )}
                  <Badge variant="outline" className="text-[10px] ml-auto">+{current.xp} XP</Badge>
                </div>
                <div className="text-sm text-foreground/90 whitespace-pre-wrap leading-relaxed">
                  {current.statement.split('**').map((seg, i) => (i % 2 === 1 ? <strong key={i}>{seg}</strong> : seg)).map((el, i) => (
                    <span key={i}>{el}</span>
                  ))}
                </div>
                {current.examples.map((ex, i) => (
                  <div key={i} className="rounded-xl bg-muted/50 border p-3 text-xs space-y-1">
                    <p className="font-semibold text-muted-foreground">Example {i + 1}</p>
                    <p><span className="text-muted-foreground">Input:</span> <code className="font-mono">{ex.input}</code></p>
                    <p><span className="text-muted-foreground">Output:</span> <code className="font-mono">{ex.output}</code></p>
                    {ex.explanation && <p><span className="text-muted-foreground">Explanation:</span> {ex.explanation}</p>}
                  </div>
                ))}
                {current.constraints && (
                  <div className="text-xs text-muted-foreground whitespace-pre-wrap">
                    <span className="font-semibold">Constraints:</span>{'\n'}{current.constraints}
                  </div>
                )}
                {current.hint && (
                  <div>
                    <button onClick={() => setHintOpen(!hintOpen)} className="text-xs font-semibold text-amber-600 dark:text-amber-400 inline-flex items-center gap-1">
                      <Lightbulb className="h-3.5 w-3.5" /> {hintOpen ? 'Hide Hint' : 'Show Hint'}
                    </button>
                    {hintOpen && <p className="mt-1.5 text-xs bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 rounded-lg p-2.5">{current.hint}</p>}
                  </div>
                )}
              </div>

              {/* EDITOR */}
              <div className="rounded-2xl border bg-zinc-950 overflow-hidden">
                <div className="flex items-center justify-between px-3 py-2 border-b border-zinc-800 bg-zinc-900">
                  <div className="flex gap-1">
                    {LANGS.map((l) => (
                      <button
                        key={l.key}
                        onClick={() => switchLanguage(l.key)}
                        className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                          language === l.key ? 'bg-zinc-700 text-white' : 'text-zinc-400 hover:text-zinc-200'
                        }`}
                      >
                        {l.label}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setCode(starterFor(current, language))}
                      title="Reset to starter code"
                      className="text-zinc-400 hover:text-zinc-200 p-1"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                    </button>
                    <span className="text-[10px] text-zinc-500 hidden sm:inline">{language === 'java' ? 'Write method inside class Solution' : 'Ctrl+Enter = Run'}</span>
                  </div>
                </div>
                <div className="flex max-h-[320px] sm:max-h-[380px] overflow-hidden">
                  <div ref={gutterRef} className="select-none overflow-hidden py-3 pl-3 pr-2 text-right font-mono text-[12px] leading-5 text-zinc-600 bg-zinc-950 shrink-0">
                    {Array.from({ length: lineCount }, (_, i) => (
                      <div key={i}>{i + 1}</div>
                    ))}
                  </div>
                  <textarea
                    ref={areaRef}
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    onKeyDown={onKeyDown}
                    onScroll={(e) => {
                      if (gutterRef.current) gutterRef.current.scrollTop = e.currentTarget.scrollTop
                    }}
                    spellCheck={false}
                    className="flex-1 resize-none bg-zinc-950 text-zinc-100 font-mono text-[12px] leading-5 py-3 pr-4 outline-none min-h-[320px] sm:min-h-[380px]"
                    aria-label="Code editor"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-2 px-3 py-2.5 border-t border-zinc-800 bg-zinc-900">
                  <div className="flex-1 min-w-[180px] flex items-center gap-1.5">
                    <Terminal className="h-3.5 w-3.5 text-zinc-500 shrink-0" />
                    <input
                      value={argsText}
                      onChange={(e) => setArgsText(e.target.value)}
                      placeholder='Custom args JSON — e.g. [[2,7,11,15], 9]'
                      className="flex-1 bg-zinc-800 rounded-md px-2.5 py-1.5 text-[11px] font-mono text-zinc-200 placeholder:text-zinc-600 outline-none border border-zinc-700 focus:border-sky-600"
                      aria-label="Custom arguments"
                    />
                  </div>
                  <button
                    onClick={doRun}
                    disabled={running !== ''}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-700 hover:bg-zinc-600 disabled:opacity-50 text-white text-xs font-semibold px-3.5 py-1.5 transition-colors"
                  >
                    {running === 'run' ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />} Run
                  </button>
                  <button
                    onClick={doSubmit}
                    disabled={running !== ''}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-semibold px-3.5 py-1.5 transition-colors"
                  >
                    {running === 'submit' ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />} Submit
                  </button>
                </div>
              </div>

              {/* RUN OUTPUT */}
              {practiceOut && (
                <div className="rounded-2xl border bg-card p-4 space-y-2">
                  <h4 className="font-bold text-sm flex items-center gap-1.5">
                    <Play className="h-4 w-4 text-sky-500" /> Run result
                    <span className="text-[10px] font-normal text-muted-foreground">{practiceOut.timeMs}ms</span>
                  </h4>
                  {practiceOut.ok ? (
                    <p className="text-xs"><span className="text-muted-foreground">Return value:</span> <code className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">{practiceOut.got}</code></p>
                  ) : (
                    <p className="text-xs text-rose-600 dark:text-rose-400">{practiceOut.error ?? practiceOut.stderr ?? 'Kuch galat hai'}</p>
                  )}
                  {practiceOut.stdout && (
                    <pre className="text-[11px] font-mono bg-muted/60 rounded-lg p-2.5 whitespace-pre-wrap max-h-40 overflow-y-auto">{practiceOut.stdout}</pre>
                  )}
                </div>
              )}

              {/* SUBMIT RESULTS */}
              {submitOut && (
                <div className="rounded-2xl border bg-card p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-sm flex items-center gap-1.5">
                      <Send className="h-4 w-4 text-violet-500" /> Submit result
                    </h4>
                    <span className={`text-xs font-bold ${submitOut.ok ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {submitOut.passed}/{submitOut.total} test cases passed · {submitOut.timeMs}ms
                    </span>
                  </div>
                  <div className="space-y-1.5 max-h-72 overflow-y-auto">
                    {submitOut.results.map((r) => (
                      <div
                        key={r.index}
                        className={`rounded-lg border p-2.5 text-xs ${r.passed ? 'border-emerald-200 dark:border-emerald-900 bg-emerald-50/60 dark:bg-emerald-950/20' : 'border-rose-200 dark:border-rose-900 bg-rose-50/60 dark:bg-rose-950/20'}`}
                      >
                        <div className="flex items-center gap-1.5 font-semibold">
                          {r.passed ? <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" /> : <XCircle className="h-3.5 w-3.5 text-rose-500" />}
                          Test {r.index + 1} — {r.passed ? 'Passed' : 'Failed'}
                          {r.error && <span className="font-normal text-rose-500 truncate ml-1">{r.error}</span>}
                        </div>
                        {!r.passed && (
                          <div className="mt-1.5 grid sm:grid-cols-2 gap-1.5 font-mono text-[11px]">
                            <p className="text-muted-foreground">Expected: <span className="text-emerald-600 dark:text-emerald-400">{r.expected}</span></p>
                            <p className="text-muted-foreground">Got: <span className="text-rose-600 dark:text-rose-400">{r.got}</span></p>
                          </div>
                        )}
                      </div>
                    ))}
                    {submitOut.results.length === 0 && submitOut.stderr && (
                      <pre className="text-[11px] font-mono bg-rose-50 dark:bg-rose-950/30 rounded-lg p-2.5 whitespace-pre-wrap">{submitOut.stderr}</pre>
                    )}
                  </div>
                  {submitOut.ok && submitOut.xpGained ? (
                    <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                      <Trophy className="h-4 w-4 text-amber-500" /> First solve — +{submitOut.xpGained} XP! Visible in Profile and Friends tabs.
                    </p>
                  ) : null}
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed p-10 text-center">
              <p className="text-4xl mb-3">👨‍💻</p>
              <p className="font-medium mb-1">Choose a problem from the left panel</p>
              <p className="text-sm text-muted-foreground">Write code → Run (custom args) → Submit (hidden test cases)</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
