'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Play,
  Send,
  CheckCircle2,
  XCircle,
  Loader2,
  RotateCcw,
  Terminal,
  Trophy,
  Timer,
  Pause,
  Copy,
  Check,
  ExternalLink,
  BookCheck,
  Zap,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/hooks/use-toast'

export type CodeProblemItem = {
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

export type SolveTimeEntry = {
  bestSec: number
  lastSec: number
  attempts: number
  solvedAt: string
  language: string
}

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
  solveTime?: SolveTimeEntry | null
  isNewBest?: boolean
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

const LANGS = [
  { key: 'javascript', label: 'JavaScript' },
  { key: 'python', label: 'Python 3' },
  { key: 'java', label: 'Java' },
] as const
type Lang = (typeof LANGS)[number]['key']

export function formatDuration(sec: number): string {
  const s = Math.max(0, Math.floor(sec))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const rem = s % 60
  const pad = (n: number) => String(n).padStart(2, '0')
  return h > 0 ? `${h}:${pad(m)}:${pad(rem)}` : `${pad(m)}:${pad(rem)}`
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

function scratchpadStarter(lang: Lang, title: string): string {
  const cleanTitle = title.replace(/\s+/g, ' ').trim()
  if (lang === 'python') {
    return `# ${cleanTitle}\nimport sys\n\ndef solve():\n    # Write your solution here\n    print("Hello from Python!")\n\nsolve()\n`
  }
  if (lang === 'java') {
    return `// ${cleanTitle}\nimport java.util.*;\n\npublic class Main {\n  public static void main(String[] args) {\n    // Write your solution here\n    System.out.println("Hello from Java!");\n  }\n}\n`
  }
  return `// ${cleanTitle}\nfunction solve() {\n  // Write your solution here\n  return "Hello from JS!";\n}\n\nconsole.log(solve());\n`
}

function draftStorageKey(problem: CodeProblemItem | null, questionId: number, lang: Lang): string {
  return `prepup_inline_code_${problem ? `p_${problem.id}` : `q_${questionId}`}_${lang}`
}

export default function InlineCodeWorkspace({
  questionId,
  questionTitle,
  problem,
  isSolved,
  solveTimeInfo,
  isLearned,
  onMarkLearned,
  onSolvedUpdated,
  onOpenFullLab,
}: {
  questionId: number
  questionTitle: string
  problem: CodeProblemItem | null
  isSolved: boolean
  solveTimeInfo: SolveTimeEntry | null
  isLearned: boolean
  onMarkLearned: () => void
  onSolvedUpdated: (key: string, solveTime: SolveTimeEntry | null, problemId: number | null, language: string) => void
  onOpenFullLab?: (slug: string) => void
}) {
  const { toast } = useToast()
  const getStarter = useCallback(
    (lang: Lang): string => {
      if (!problem) return scratchpadStarter(lang, questionTitle)
      if (lang === 'python') return problem.starterPy || ''
      if (lang === 'java') return problem.starterJava || problem.starterJs || ''
      return problem.starterJs || ''
    },
    [problem, questionTitle]
  )

  const loadDraftOrStarter = useCallback(
    (lang: Lang): string => {
      if (typeof window !== 'undefined') {
        try {
          const saved = localStorage.getItem(draftStorageKey(problem, questionId, lang))
          if (saved !== null) return saved
        } catch {
          /* ignore */
        }
      }
      return getStarter(lang)
    },
    [problem, questionId, getStarter]
  )

  const [language, setLanguage] = useState<Lang>('javascript')
  const [code, setCode] = useState<string>(() => loadDraftOrStarter('javascript'))
  const [argsText, setArgsText] = useState<string>(() => {
    if (problem?.examples?.[0]) {
      const sample = parseExampleArgs(problem.examples[0].input)
      return sample ? JSON.stringify(sample) : ''
    }
    return ''
  })
  const [stdinText, setStdinText] = useState<string>('')
  const [running, setRunning] = useState<'' | 'run' | 'submit' | 'save-time'>('')
  const [practiceOut, setPracticeOut] = useState<PracticeResult | null>(null)
  const [submitOut, setSubmitOut] = useState<SubmitResult | null>(null)
  const [copied, setCopied] = useState(false)
  const [lastSolvedSessionSec, setLastSolvedSessionSec] = useState<number | null>(null)

  // ---- Stopwatch state ----
  const [elapsedSec, setElapsedSec] = useState(0)
  const [timerRunning, setTimerRunning] = useState(true)

  const gutterRef = useRef<HTMLDivElement>(null)
  const areaRef = useRef<HTMLTextAreaElement>(null)

  const switchLanguage = (nextLang: Lang) => {
    setLanguage(nextLang)
    setCode(loadDraftOrStarter(nextLang))
    setPracticeOut(null)
    setSubmitOut(null)
  }

  // Stopwatch tick
  useEffect(() => {
    if (!timerRunning) return
    const id = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1)
    }, 1000)
    return () => window.clearInterval(id)
  }, [timerRunning])

  const updateCode = (next: string) => {
    setCode(next)
    try {
      localStorage.setItem(draftStorageKey(problem, questionId, language), next)
    } catch {
      /* ignore quota */
    }
  }

  const resetCode = () => {
    const starter = getStarter(language)
    setCode(starter)
    try {
      localStorage.removeItem(draftStorageKey(problem, questionId, language))
    } catch {
      /* ignore */
    }
    toast({ title: 'Starter code reset' })
  }

  const copyCode = async () => {
    try {
      await navigator.clipboard?.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      /* ignore */
    }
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

  const doRun = async (overrideArgs?: unknown[]) => {
    if (running) return
    if (problem) {
      const args = overrideArgs ?? parsedArgs()
      if (args === null) {
        toast({
          title: 'Custom args ka JSON galat hai',
          description: 'e.g. [[2,7,11,15], 9] ya ["anagram", "nagaram"]',
          variant: 'destructive',
        })
        return
      }
      setRunning('run')
      setPracticeOut(null)
      setSubmitOut(null)
      try {
        const res = await fetch('/api/code', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ mode: 'practice', problemId: problem.id, language, code, args }),
        })
        const data = await res.json()
        if (!res.ok) throw new Error(data?.error ?? 'Run fail')
        setPracticeOut(data)
      } catch (e) {
        toast({ title: e instanceof Error ? e.message : 'Run fail', variant: 'destructive' })
      } finally {
        setRunning('')
      }
      return
    }

    // Scratchpad free-run mode (no CodeProblem in DB)
    setRunning('run')
    setPracticeOut(null)
    setSubmitOut(null)
    try {
      const res = await fetch('/api/code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'run', language, code, stdin: stdinText }),
      })
      const data = await res.json()
      if (!res.ok && !data?.stderr) throw new Error(data?.error ?? 'Run fail')
      setPracticeOut({
        ok: !!data.ok,
        stdout: data.stdout,
        stderr: data.stderr,
        timedOut: data.timedOut,
        timeMs: data.timeMs ?? 0,
      })
    } catch (e) {
      toast({ title: e instanceof Error ? e.message : 'Run fail', variant: 'destructive' })
    } finally {
      setRunning('')
    }
  }

  const doSubmit = async () => {
    if (!problem || running) return
    setRunning('submit')
    setPracticeOut(null)
    setSubmitOut(null)
    const timeTaken = elapsedSec
    try {
      const res = await fetch('/api/code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'submit',
          problemId: problem.id,
          language,
          code,
          timeTakenSec: timeTaken,
        }),
      })
      const data: SubmitResult & { error?: string } = await res.json()
      if (!res.ok) throw new Error(data?.error ?? 'Submit fail')
      setSubmitOut(data)
      if (data.ok) {
        setTimerRunning(false)
        setLastSolvedSessionSec(timeTaken)
        const solveTimeObj: SolveTimeEntry = data.solveTime ?? {
          bestSec: solveTimeInfo ? Math.min(solveTimeInfo.bestSec, timeTaken) : timeTaken,
          lastSec: timeTaken,
          attempts: (solveTimeInfo?.attempts ?? 0) + 1,
          solvedAt: new Date().toISOString(),
          language,
        }
        onSolvedUpdated(`p:${problem.id}`, solveTimeObj, problem.id, language)
        toast({
          title:
            data.xpGained && data.xpGained > 0
              ? `Solved in ${formatDuration(timeTaken)}! +${data.xpGained} XP 🎉`
              : data.isNewBest
                ? `New Best Time: ${formatDuration(timeTaken)} 🏆`
                : `All tests passed in ${formatDuration(timeTaken)} ✅`,
          description: data.level ? `Level ${data.level.level} — ${data.level.title}` : undefined,
        })
      }
    } catch (e) {
      toast({ title: e instanceof Error ? e.message : 'Submit fail', variant: 'destructive' })
    } finally {
      setRunning('')
    }
  }

  const doSaveScratchpadSolve = async () => {
    if (running) return
    setRunning('save-time')
    const timeTaken = elapsedSec
    try {
      const res = await fetch('/api/code', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ questionId, timeTakenSec: timeTaken, language }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data?.error ?? 'Failed to save time')
      setTimerRunning(false)
      setLastSolvedSessionSec(timeTaken)
      onSolvedUpdated(`q:${questionId}`, data.solveTime, null, language)
      toast({
        title: data.isNewBest
          ? `New Best Time Saved: ${formatDuration(timeTaken)} 🏆`
          : `Solve time saved: ${formatDuration(timeTaken)} ✅`,
      })
    } catch (e) {
      toast({ title: e instanceof Error ? e.message : 'Failed to save time', variant: 'destructive' })
    } finally {
      setRunning('')
    }
  }

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault()
      const ta = e.currentTarget
      const s = ta.selectionStart
      const end = ta.selectionEnd
      if (e.shiftKey) {
        // Outdent current line by up to 2 spaces
        const lineStart = code.lastIndexOf('\n', s - 1) + 1
        if (code.slice(lineStart, lineStart + 2) === '  ') {
          const next = code.slice(0, lineStart) + code.slice(lineStart + 2)
          updateCode(next)
          requestAnimationFrame(() => {
            ta.selectionStart = Math.max(lineStart, s - 2)
            ta.selectionEnd = Math.max(lineStart, end - 2)
          })
        }
      } else {
        const next = code.slice(0, s) + '  ' + code.slice(end)
        updateCode(next)
        requestAnimationFrame(() => {
          ta.selectionStart = ta.selectionEnd = s + 2
        })
      }
    }
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey) && e.shiftKey && problem) {
      e.preventDefault()
      void doSubmit()
    } else if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault()
      void doRun()
    }
  }

  const lineCount = useMemo(() => Math.max(1, code.split('\n').length), [code])

  return (
    <div className="rounded-xl border border-sky-500/30 bg-muted/30 p-3 sm:p-4 space-y-3">
      {/* TOP BAR: Stopwatch + Solve History + Full Lab link */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {/* Live Stopwatch Widget */}
          <div className="inline-flex items-center gap-1.5 rounded-lg border bg-background px-2.5 py-1 shadow-xs">
            <span
              className={`h-2 w-2 rounded-full ${
                timerRunning ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
              }`}
            />
            <Timer className="h-3.5 w-3.5 text-sky-500" />
            <span className="font-mono text-xs font-bold tabular-nums min-w-[44px]">
              {formatDuration(elapsedSec)}
            </span>
            <button
              type="button"
              onClick={() => setTimerRunning((v) => !v)}
              title={timerRunning ? 'Pause stopwatch' : 'Resume stopwatch'}
              className="p-0.5 rounded hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
              aria-label={timerRunning ? 'Pause stopwatch' : 'Resume stopwatch'}
            >
              {timerRunning ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
            </button>
            <button
              type="button"
              onClick={() => {
                setElapsedSec(0)
                setTimerRunning(true)
              }}
              title="Reset stopwatch"
              className="p-0.5 rounded hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
              aria-label="Reset stopwatch"
            >
              <RotateCcw className="h-3 w-3" />
            </button>
          </div>

          {solveTimeInfo && (
            <Badge className="bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-0 text-[11px] gap-1">
              <Trophy className="h-3 w-3 text-amber-500" />
              Best: {formatDuration(solveTimeInfo.bestSec)} · Last: {formatDuration(solveTimeInfo.lastSec)}
              {solveTimeInfo.attempts > 1 ? ` (${solveTimeInfo.attempts}x)` : ''}
            </Badge>
          )}

          {isSolved && !solveTimeInfo && (
            <Badge className="bg-emerald-600 text-white border-0 text-[11px] gap-1">
              <CheckCircle2 className="h-3 w-3" /> Solved
            </Badge>
          )}
        </div>

        {problem && onOpenFullLab && (
          <button
            type="button"
            onClick={() => onOpenFullLab(problem.slug)}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-600 dark:text-sky-400 hover:underline"
          >
            Full Code Lab <ExternalLink className="h-3 w-3" />
          </button>
        )}
      </div>

      {/* PROBLEM EXAMPLES & CONSTRAINTS (when matched CodeProblem exists) */}
      {problem && (
        <div className="space-y-2">
          {problem.statement && (
            <div className="text-xs sm:text-[13px] text-foreground/90 whitespace-pre-wrap leading-relaxed rounded-lg bg-background/80 border p-2.5">
              {problem.statement
                .split('**')
                .map((seg, i) => (i % 2 === 1 ? <strong key={i}>{seg}</strong> : seg))}
            </div>
          )}
          {problem.examples.length > 0 && (
            <div className="grid sm:grid-cols-2 gap-2">
              {problem.examples.slice(0, 2).map((ex, i) => {
                const sampleArgs = parseExampleArgs(ex.input)
                return (
                  <div key={i} className="rounded-lg bg-background/80 border p-2.5 text-[11px] space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-muted-foreground">Example {i + 1}</span>
                      {sampleArgs && (
                        <button
                          type="button"
                          onClick={() => {
                            setArgsText(JSON.stringify(sampleArgs))
                            void doRun(sampleArgs)
                          }}
                          className="inline-flex items-center gap-1 text-[10px] font-semibold text-sky-600 dark:text-sky-400 hover:underline"
                        >
                          <Zap className="h-2.5 w-2.5" /> Test this
                        </button>
                      )}
                    </div>
                    <p className="truncate" title={ex.input}>
                      <span className="text-muted-foreground">In:</span> <code className="font-mono">{ex.input}</code>
                    </p>
                    <p className="truncate" title={ex.output}>
                      <span className="text-muted-foreground">Out:</span> <code className="font-mono">{ex.output}</code>
                    </p>
                  </div>
                )
              })}
            </div>
          )}
          {problem.constraints && (
            <p className="text-[11px] text-muted-foreground">
              <span className="font-semibold">Constraints:</span> {problem.constraints.replace(/\n/g, ' · ')}
            </p>
          )}
        </div>
      )}

      {/* INLINE CODE EDITOR */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-950 overflow-hidden shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 border-b border-zinc-800 bg-zinc-900">
          <div className="flex gap-1">
            {LANGS.map((l) => (
              <button
                key={l.key}
                type="button"
                onClick={() => switchLanguage(l.key)}
                className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                  language === l.key ? 'bg-sky-600 text-white' : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] text-zinc-500 hidden md:inline">
              {problem ? 'Ctrl+Enter = Run · Ctrl+Shift+Enter = Submit' : 'Ctrl+Enter = Run'}
            </span>
            <button
              type="button"
              onClick={copyCode}
              title="Copy code"
              className="text-zinc-400 hover:text-zinc-200 p-1 rounded hover:bg-zinc-800"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
            </button>
            <button
              type="button"
              onClick={resetCode}
              title="Reset to starter code"
              className="text-zinc-400 hover:text-zinc-200 p-1 rounded hover:bg-zinc-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="flex max-h-[300px] sm:max-h-[340px] overflow-hidden">
          <div
            ref={gutterRef}
            className="select-none overflow-hidden py-3 pl-3 pr-2 text-right font-mono text-[12px] leading-5 text-zinc-600 bg-zinc-950 shrink-0"
          >
            {Array.from({ length: lineCount }, (_, i) => (
              <div key={i}>{i + 1}</div>
            ))}
          </div>
          <textarea
            ref={areaRef}
            value={code}
            onChange={(e) => updateCode(e.target.value)}
            onKeyDown={onKeyDown}
            onScroll={(e) => {
              if (gutterRef.current) gutterRef.current.scrollTop = e.currentTarget.scrollTop
            }}
            spellCheck={false}
            className="flex-1 resize-none bg-zinc-950 text-zinc-100 font-mono text-[12px] leading-5 py-3 pr-4 outline-none min-h-[240px] sm:min-h-[280px]"
            aria-label="Inline code editor"
          />
        </div>

        {/* ACTION BAR */}
        <div className="flex flex-wrap items-center gap-2 px-3 py-2.5 border-t border-zinc-800 bg-zinc-900">
          <div className="flex-1 min-w-[180px] flex items-center gap-1.5">
            <Terminal className="h-3.5 w-3.5 text-zinc-500 shrink-0" />
            {problem ? (
              <input
                value={argsText}
                onChange={(e) => setArgsText(e.target.value)}
                placeholder='Custom args JSON — e.g. ["anagram", "nagaram"]'
                className="flex-1 bg-zinc-800 rounded-md px-2.5 py-1.5 text-[11px] font-mono text-zinc-200 placeholder:text-zinc-500 outline-none border border-zinc-700 focus:border-sky-500"
                aria-label="Custom arguments"
              />
            ) : (
              <input
                value={stdinText}
                onChange={(e) => setStdinText(e.target.value)}
                placeholder="Optional stdin input..."
                className="flex-1 bg-zinc-800 rounded-md px-2.5 py-1.5 text-[11px] font-mono text-zinc-200 placeholder:text-zinc-500 outline-none border border-zinc-700 focus:border-sky-500"
                aria-label="Stdin input"
              />
            )}
          </div>
          <button
            type="button"
            onClick={() => doRun()}
            disabled={running !== ''}
            className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-700 hover:bg-zinc-600 disabled:opacity-50 text-white text-xs font-semibold px-3.5 py-1.5 transition-colors"
          >
            {running === 'run' ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />}
            Run
          </button>
          {problem ? (
            <button
              type="button"
              onClick={doSubmit}
              disabled={running !== ''}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-semibold px-3.5 py-1.5 transition-colors"
            >
              {running === 'submit' ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
              Submit
            </button>
          ) : (
            <button
              type="button"
              onClick={doSaveScratchpadSolve}
              disabled={running !== ''}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-semibold px-3.5 py-1.5 transition-colors"
              title="Stop timer and save how fast you solved this question"
            >
              {running === 'save-time' ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <CheckCircle2 className="h-3.5 w-3.5" />
              )}
              Save Solve Time
            </button>
          )}
        </div>
      </div>

      {/* PRACTICE / RUN OUTPUT */}
      {practiceOut && (
        <div className="rounded-xl border bg-background p-3 space-y-2">
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-xs flex items-center gap-1.5">
              <Play className="h-3.5 w-3.5 text-sky-500" /> Run Output
            </h4>
            <span className="text-[10px] text-muted-foreground">{practiceOut.timeMs}ms</span>
          </div>
          {practiceOut.ok ? (
            practiceOut.got !== undefined ? (
              <p className="text-xs">
                <span className="text-muted-foreground">Return value:</span>{' '}
                <code className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                  {practiceOut.got}
                </code>
              </p>
            ) : (
              !practiceOut.stdout && (
                <p className="text-xs text-emerald-600 dark:text-emerald-400">Executed successfully (no stdout)</p>
              )
            )
          ) : (
            <p className="text-xs text-rose-600 dark:text-rose-400 whitespace-pre-wrap">
              {practiceOut.error ?? practiceOut.stderr ?? 'Execution failed'}
            </p>
          )}
          {practiceOut.stdout && (
            <pre className="text-[11px] font-mono bg-muted/60 rounded-lg p-2.5 whitespace-pre-wrap max-h-40 overflow-y-auto">
              {practiceOut.stdout}
            </pre>
          )}
        </div>
      )}

      {/* SUBMIT RESULTS */}
      {submitOut && (
        <div className="rounded-xl border bg-background p-3 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="font-bold text-xs flex items-center gap-1.5">
              <Send className="h-3.5 w-3.5 text-violet-500" /> Submit Result
            </h4>
            <span className={`text-xs font-bold ${submitOut.ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
              {submitOut.passed}/{submitOut.total} test cases passed · {submitOut.timeMs}ms
            </span>
          </div>

          {submitOut.ok && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 p-2.5">
              <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-300 flex flex-wrap items-center gap-2">
                <Trophy className="h-4 w-4 text-amber-500 shrink-0" />
                <span>
                  Solved in <strong>{formatDuration(lastSolvedSessionSec ?? elapsedSec)}</strong>
                  {submitOut.isNewBest ? ' (New Best Time! 🏆)' : ''}
                  {submitOut.xpGained ? ` · +${submitOut.xpGained} XP` : ''}
                </span>
              </div>
              {!isLearned && (
                <button
                  type="button"
                  onClick={onMarkLearned}
                  className="inline-flex items-center gap-1 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-semibold px-2.5 py-1 transition-colors"
                >
                  <BookCheck className="h-3.5 w-3.5" /> Mark Learned
                </button>
              )}
            </div>
          )}

          {submitOut.stdout && (
            <pre className="text-[11px] font-mono bg-muted/60 rounded-lg p-2 whitespace-pre-wrap max-h-32 overflow-y-auto">
              {submitOut.stdout}
            </pre>
          )}

          <div className="space-y-1.5 max-h-60 overflow-y-auto">
            {submitOut.results.map((r) => (
              <div
                key={r.index}
                className={`rounded-lg border p-2 text-xs ${
                  r.passed
                    ? 'border-emerald-200 dark:border-emerald-900 bg-emerald-50/60 dark:bg-emerald-950/20'
                    : 'border-rose-200 dark:border-rose-900 bg-rose-50/60 dark:bg-rose-950/20'
                }`}
              >
                <div className="flex items-center gap-1.5 font-semibold">
                  {r.passed ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                  ) : (
                    <XCircle className="h-3.5 w-3.5 text-rose-500 shrink-0" />
                  )}
                  <span>
                    Test {r.index + 1} — {r.passed ? 'Passed' : 'Failed'}
                  </span>
                  {r.error && <span className="font-normal text-rose-500 truncate ml-1">{r.error}</span>}
                </div>
                {!r.passed && (
                  <div className="mt-1 grid sm:grid-cols-2 gap-1.5 font-mono text-[11px]">
                    <p className="text-muted-foreground">
                      Expected: <span className="text-emerald-600 dark:text-emerald-400">{r.expected}</span>
                    </p>
                    <p className="text-muted-foreground">
                      Got: <span className="text-rose-600 dark:text-rose-400">{r.got}</span>
                    </p>
                  </div>
                )}
              </div>
            ))}
            {submitOut.results.length === 0 && submitOut.stderr && (
              <pre className="text-[11px] font-mono bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 rounded-lg p-2.5 whitespace-pre-wrap">
                {submitOut.stderr}
              </pre>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
