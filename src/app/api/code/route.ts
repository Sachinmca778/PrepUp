import { NextRequest, NextResponse } from 'next/server'
import { execFile } from 'child_process'
import { mkdtemp, writeFile, rm } from 'fs/promises'
import { tmpdir } from 'os'
import path from 'path'
import { db } from '@/lib/db'
import { getSessionUser } from '@/lib/auth'
import { addXp } from '@/lib/server-xp'

export const dynamic = 'force-dynamic'
export const maxDuration = 30

const TIMEOUT_MS = 8000
const MAX_CODE = 20000
const MAX_OUTPUT = 16000
const LANGS = new Set(['javascript', 'python'])

/** light hardening for a friends-only study app */
const BLOCKED = [/child_process/, /require\s*\(\s*['"]net['"]/, /require\s*\(\s*['"]http['"]/, /import\s+socket/, /__import__\s*\(\s*['"]socket['"]/]

type TestResult = {
  index: number
  passed: boolean
  expected: string
  got: string
  error?: string
}

function runProcess(
  cmd: string,
  args: string[],
  opts: { cwd: string; stdin?: string; timeout: number }
): Promise<{ stdout: string; stderr: string; timedOut: boolean; code: number | null; timeMs: number }> {
  return new Promise((resolve) => {
    const start = Date.now()
    const child = execFile(
      cmd,
      args,
      { cwd: opts.cwd, timeout: opts.timeout, killSignal: 'SIGKILL', maxBuffer: 4 * 1024 * 1024, env: { ...process.env, HOME: opts.cwd, LANG: 'C.UTF-8' } },
      (err, stdout, stderr) => {
        const timedOut = !!(err && (err as NodeJS.ErrnoException & { killed?: boolean }).killed)
        resolve({
          stdout: String(stdout ?? '').slice(0, MAX_OUTPUT),
          stderr: (err && !timedOut ? String(err.message) + '\n' : '') + String(stderr ?? '').slice(0, MAX_OUTPUT),
          timedOut,
          code: err ? ((err as NodeJS.ErrnoException & { code?: unknown }).code as unknown as number ?? 1) : 0,
          timeMs: Date.now() - start,
        })
      }
    )
    if (opts.stdin && child.stdin) {
      child.stdin.write(opts.stdin)
      child.stdin.end()
    } else {
      child.stdin?.end()
    }
  })
}

/** normalize JSON for deep-compare (sorted object keys) */
function normalize(v: unknown): string {
  if (Array.isArray(v)) return '[' + v.map(normalize).join(',') + ']'
  if (v && typeof v === 'object') {
    const o = v as Record<string, unknown>
    return '{' + Object.keys(o).sort().map((k) => JSON.stringify(k) + ':' + normalize(o[k])).join(',') + '}'
  }
  if (typeof v === 'number' && Number.isFinite(v)) return String(v)
  return JSON.stringify(v ?? null)
}

const JS_HARNESS = (fn: string, testFile: string) => `
;(function(){
  var fs = require('fs');
  var tests = JSON.parse(fs.readFileSync(${JSON.stringify(testFile)}, 'utf8'));
  var fn = null;
  try { fn = eval(${JSON.stringify(fn)}); } catch (e) {}
  if (typeof fn !== 'function' && typeof module !== 'undefined' && module.exports) fn = module.exports[${JSON.stringify(fn)}];
  var out = [];
  tests.forEach(function(t){
    if (typeof fn !== 'function') { out.push({ ok:false, error:'Function "${fn}" not found — starter code change mat karo' }); return; }
    try {
      var args = JSON.parse(JSON.stringify(t.args));
      var r = fn.apply(null, args);
      out.push({ ok: true, got: r === undefined ? null : r });
    } catch (e) { out.push({ ok: false, error: String(e && e.message || e) }); }
  });
  process.stdout.write('__PREPUP__' + JSON.stringify(out));
})();
`

const PY_HARNESS = (fn: string, testFile: string) => `
import json, sys
with open(${JSON.stringify(testFile)}) as f:
    _tests = json.load(f)
_fn = None
for _name in (${JSON.stringify(snake(fn))}, ${JSON.stringify(fn)}):
    if callable(globals().get(_name)):
        _fn = globals()[_name]
        break
_out = []
for _t in _tests:
    if not callable(_fn):
        _out.append({'ok': False, 'error': 'Function "${snake(fn)}" not found — starter code change mat karo'})
        break
    try:
        _r = _fn(*_t['args'])
        if isinstance(_r, tuple):
            _r = list(_r)
        _out.append({'ok': True, 'got': _r})
    except Exception as _e:
        _out.append({'ok': False, 'error': str(_e)})
sys.stdout.write('__PREPUP__' + json.dumps(_out))
`

/** twoSum → two_sum (Python starter uses snake_case) */
function snake(s: string): string {
  return s.replace(/([A-Z])/g, '_$1').toLowerCase()
}

/** GET — problem list + my solved ids */
export async function GET(req: NextRequest) {
  try {
    const user = await getSessionUser(req)
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const [problems, solves] = await Promise.all([
      db.codeProblem.findMany({ orderBy: [{ order: 'asc' }, { id: 'asc' }] }),
      db.codeSolve.findMany({ where: { userId: user.id }, select: { problemId: true, language: true, solvedAt: true } }),
    ])

    return NextResponse.json({
      problems: problems.map((p) => ({
        id: p.id,
        slug: p.slug,
        title: p.title,
        difficulty: p.difficulty,
        topicTag: p.topicTag,
        statement: p.statement,
        examples: safeJson(p.examples, []),
        constraints: p.constraints,
        hint: p.hint,
        functionName: p.functionName,
        starterJs: p.starterJs,
        starterPy: p.starterPy,
        xp: p.xp,
      })),
      solved: solves.map((s) => ({ problemId: s.problemId, language: s.language, solvedAt: s.solvedAt })),
    })
  } catch (e) {
    console.error('code GET error', e)
    return NextResponse.json({ error: 'Failed to load problems' }, { status: 500 })
  }
}

function safeJson<T>(raw: string, fallback: T): T {
  try {
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

/** POST — { mode: 'run', language, code, stdin } | { mode: 'submit', problemId, language, code } */
export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser(req)
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await req.json().catch(() => null)
    const mode = body?.mode === 'submit' ? 'submit' : body?.mode === 'practice' ? 'practice' : 'run'
    const language = String(body?.language ?? 'javascript')
    const code = String(body?.code ?? '')
    if (!LANGS.has(language)) return NextResponse.json({ error: 'Unsupported language' }, { status: 400 })
    if (!code.trim()) return NextResponse.json({ error: 'Code likho pehle' }, { status: 400 })
    if (code.length > MAX_CODE) return NextResponse.json({ error: 'Code too long' }, { status: 400 })
    for (const rx of BLOCKED) {
      if (rx.test(code)) {
        return NextResponse.json({ error: 'Yeh sandbox me allowed nahi hai (network/process access blocked)' }, { status: 400 })
      }
    }

    const dir = await mkdtemp(path.join(tmpdir(), 'prepup-code-'))
    try {
      const ext = language === 'python' ? 'py' : 'js'
      const file = path.join(dir, `main.${ext}`)

      if (mode === 'run') {
        const stdin = String(body?.stdin ?? '').slice(0, 8000)
        await writeFile(file, code, 'utf8')
        const cmd = language === 'python' ? 'python3' : 'node'
        const res = await runProcess(cmd, [file], { cwd: dir, stdin, timeout: TIMEOUT_MS })
        return NextResponse.json({
          ok: !res.timedOut && res.code === 0,
          mode: 'run',
          stdout: res.stdout,
          stderr: res.stderr,
          timedOut: res.timedOut,
          timeMs: res.timeMs,
        })
      }

      // ---- practice mode: run the problem's function with custom args (no XP) ----
      const practiceProblemId = Number(body?.problemId)
      const problem =
        mode === 'practice'
          ? await db.codeProblem.findUnique({ where: { id: practiceProblemId } })
          : await db.codeProblem.findUnique({ where: { id: Number(body?.problemId) } })
      if (!problem) return NextResponse.json({ error: 'Problem not found' }, { status: 404 })

      if (mode === 'practice') {
        const args = Array.isArray(body?.args) ? (body.args as unknown[]) : []
        const testFile = path.join(dir, 'tests.json')
        await writeFile(testFile, JSON.stringify([{ args }]), 'utf8')
        const fullCode =
          language === 'python'
            ? `${code}\n${PY_HARNESS(problem.functionName, testFile)}`
            : `${code}\n${JS_HARNESS(problem.functionName, testFile)}`
        await writeFile(file, fullCode, 'utf8')
        const cmd = language === 'python' ? 'python3' : 'node'
        const res = await runProcess(cmd, [file], { cwd: dir, stdin: '', timeout: TIMEOUT_MS })
        if (res.timedOut) {
          return NextResponse.json({ ok: false, mode: 'practice', timedOut: true, stderr: 'Time limit exceeded (8s)', timeMs: res.timeMs })
        }
        const marker = res.stdout.lastIndexOf('__PREPUP__')
        if (marker === -1) {
          return NextResponse.json({ ok: false, mode: 'practice', stderr: res.stderr || 'Code crash ho gaya', timeMs: res.timeMs })
        }
        let parsed: Array<{ ok: boolean; got?: unknown; error?: string }>
        try {
          parsed = JSON.parse(res.stdout.slice(marker + '__PREPUP__'.length))
        } catch {
          return NextResponse.json({ ok: false, mode: 'practice', stderr: 'Result parse fail', timeMs: res.timeMs })
        }
        const first = parsed[0]
        return NextResponse.json({
          ok: !!first?.ok,
          mode: 'practice',
          got: first?.ok ? JSON.stringify(first.got) : undefined,
          error: first?.error,
          stdout: res.stdout.slice(0, marker),
          timeMs: res.timeMs,
        })
      }

      // ---- submit mode ----
      const tests = safeJson<Array<{ args: unknown[]; expected: unknown }>>(problem.tests, [])
      if (tests.length === 0) return NextResponse.json({ error: 'Problem has no tests' }, { status: 500 })

      const testFile = path.join(dir, 'tests.json')
      await writeFile(testFile, JSON.stringify(tests), 'utf8')

      let fullCode: string
      if (language === 'python') {
        fullCode = `${code}\n${PY_HARNESS(problem.functionName, testFile)}`
      } else {
        fullCode = `${code}\n${JS_HARNESS(problem.functionName, testFile)}`
      }
      await writeFile(file, fullCode, 'utf8')

      const cmd = language === 'python' ? 'python3' : 'node'
      const res = await runProcess(cmd, [file], { cwd: dir, stdin: '', timeout: TIMEOUT_MS })

      if (res.timedOut) {
        return NextResponse.json({
          ok: false,
          mode: 'submit',
          timedOut: true,
          stderr: 'Time limit exceeded (8s) — infinite loop check karo',
          results: [],
          passed: 0,
          total: tests.length,
          timeMs: res.timeMs,
        })
      }

      const marker = res.stdout.lastIndexOf('__PREPUP__')
      if (marker === -1) {
        return NextResponse.json({
          ok: false,
          mode: 'submit',
          stderr: res.stderr || 'Code crash ho gaya (kuch bhi return nahi hua)',
          results: [],
          passed: 0,
          total: tests.length,
          timeMs: res.timeMs,
        })
      }

      let raw: Array<{ ok: boolean; got?: unknown; error?: string }>
      try {
        raw = JSON.parse(res.stdout.slice(marker + '__PREPUP__'.length))
      } catch {
        return NextResponse.json({
          ok: false,
          mode: 'submit',
          stderr: 'Result parse fail — function se normal value return karo',
          results: [],
          passed: 0,
          total: tests.length,
          timeMs: res.timeMs,
        })
      }

      const results: TestResult[] = tests.map((t, i) => {
        const r = raw[i]
        const expected = normalize(t.expected)
        if (!r || r.ok === false) {
          return { index: i, passed: false, expected, got: '—', error: r?.error ?? 'No result' }
        }
        const got = normalize(r.got)
        return { index: i, passed: got === expected, expected, got, error: got === expected ? undefined : undefined }
      })

      const passed = results.filter((r) => r.passed).length
      const allPassed = passed === tests.length

      let xpGained = 0
      let totalXp: number | null = null
      let level: { level: number; title: string; floor: number; next: number; progress: number } | null = null
      if (allPassed) {
        const existing = await db.codeSolve.findUnique({
          where: { userId_problemId: { userId: user.id, problemId: problem.id } },
        })
        if (!existing) {
          await db.codeSolve.create({
            data: { userId: user.id, problemId: problem.id, language },
          })
          const r = await addXp(user.id, problem.xp)
          xpGained = problem.xp
          totalXp = r.totalXp
          level = r.level
        }
      }

      return NextResponse.json({
        ok: allPassed,
        mode: 'submit',
        results,
        passed,
        total: tests.length,
        timeMs: res.timeMs,
        stdout: res.stdout.slice(0, marker),
        xpGained,
        totalXp,
        level,
      })
    } finally {
      rm(dir, { recursive: true, force: true }).catch(() => {})
    }
  } catch (e) {
    console.error('code POST error', e)
    return NextResponse.json({ error: 'Code run fail' }, { status: 500 })
  }
}
