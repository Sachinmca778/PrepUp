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
const JAVA_TIMEOUT_MS = 20000 // JVM start + in-memory compile + run
const MAX_CODE = 20000
const MAX_OUTPUT = 16000
const LANGS = new Set(['javascript', 'python', 'java'])

/** light hardening for a friends-only study app */
const BLOCKED = [
  /child_process/,
  /require\s*\(\s*['"]net['"]/,
  /require\s*\(\s*['"]http['"]/,
  /import\s+socket/,
  /__import__\s*\(\s*['"]socket['"]/,
  // java
  /ProcessBuilder/,
  /Runtime\s*\.\s*getRuntime/,
  /java\s*\.\s*net\s*\./,
  /java\s*\.\s*nio\s*\.\s*file/,
  /FileInputStream/,
  /FileOutputStream/,
]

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
    const defaultPath = '/usr/local/bin:/opt/homebrew/bin:/usr/bin:/bin:/usr/sbin:/sbin'
    const pathEnv = process.env.PATH ? `${process.env.PATH}:${defaultPath}` : defaultPath
    const child = execFile(
      cmd,
      args,
      { cwd: opts.cwd, timeout: opts.timeout, killSignal: 'SIGKILL', maxBuffer: 4 * 1024 * 1024, env: { ...process.env, PATH: pathEnv, HOME: opts.cwd, LANG: 'C.UTF-8' } },
      (err, stdout, stderr) => {
        const timedOut = !!(err && (err as NodeJS.ErrnoException & { killed?: boolean }).killed)
        let stderrMsg = String(stderr ?? '').slice(0, MAX_OUTPUT)
        if (err && !timedOut) {
          if ((err as NodeJS.ErrnoException).code === 'ENOENT') {
            stderrMsg = `Runtime '${cmd}' is not available in this environment.\nJavaScript is natively supported on serverless environments (like Vercel).`
          } else {
            stderrMsg = String(err.message) + '\n' + stderrMsg
          }
        }
        resolve({
          stdout: String(stdout ?? '').slice(0, MAX_OUTPUT),
          stderr: stderrMsg,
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
    if (typeof fn !== 'function') { out.push({ ok:false, error:'Function "${fn}" not found — do not rename the starter function' }); return; }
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
        _out.append({'ok': False, 'error': 'Function "${snake(fn)}" not found — do not rename the starter function'})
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

/**
 * Java harness — the Main class MUST be the first top-level class in the file
 * (java single-file source launcher runs the first class's main). User's
 * `class Solution` is appended after. Tests JSON is embedded as a string;
 * reflection converts parsed JSON args to the method's parameter types and
 * the result is serialized back to JSON. Line numbers in compile errors are
 * renumbered so users see their own line numbers.
 */
function javaEscape(s: string): string {
  return s.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '\\n').replace(/\r/g, '\\r')
}

const JAVA_HARNESS = (fn: string, testsJson: string) => `import java.util.*;
import java.lang.reflect.*;

public class Main {
  static final String TESTS = "${javaEscape(testsJson)}";
  static final String FN = ${JSON.stringify(fn)};

  public static void main(String[] a) {
    StringBuilder out = new StringBuilder();
    try { run(out); }
    catch (Throwable t) { out.setLength(0); out.append("[{\\\"ok\\\":false,\\\"error\\\":").append(J.ser(msg(t))).append("}]"); }
    System.out.print("__PREPUP__[" + out + "]");
  }

  static String msg(Throwable t) { return t.getMessage() == null ? String.valueOf(t) : t.getMessage(); }

  @SuppressWarnings("unchecked")
  static void run(StringBuilder out) throws Exception {
    List<Object> tests = (List<Object>) P.parse(TESTS);
    Class<?> cls = Class.forName("Solution", true, Main.class.getClassLoader());
    Method m = null;
    for (Method mm : cls.getDeclaredMethods()) {
      if (mm.getName().equals(FN)) { m = mm; break; }
    }
    if (m == null) throw new RuntimeException("Method " + FN + "() not found in Solution — do not rename the starter method");
    Object inst = Modifier.isStatic(m.getModifiers()) ? null : cls.getDeclaredConstructor().newInstance();
    Type[] pt = m.getGenericParameterTypes();
    boolean first = true;
    for (Object t : tests) {
      Map<String, Object> tm = (Map<String, Object>) t;
      List<Object> args = (List<Object>) tm.get("args");
      if (!first) out.append(",");
      first = false;
      try {
        if (args.size() != pt.length) throw new RuntimeException("Expected " + pt.length + " args, got " + args.size());
        Object[] c = new Object[args.size()];
        for (int i = 0; i < c.length; i++) c[i] = C.convert(args.get(i), pt[i]);
        m.setAccessible(true);
        Object r = m.invoke(inst, c);
        out.append("{\\\"ok\\\":true,\\\"got\\\":").append(J.ser(r)).append("}");
      } catch (Throwable ex) {
        Throwable cause = (ex instanceof InvocationTargetException && ex.getCause() != null) ? ex.getCause() : ex;
        out.append("{\\\"ok\\\":false,\\\"error\\\":").append(J.ser(msg(cause))).append("}");
      }
    }
  }
}

class J {
  static StringBuilder ser(Object v) { StringBuilder sb = new StringBuilder(); ser(v, sb); return sb; }
  static void ser(Object v, StringBuilder sb) {
    if (v == null) { sb.append("null"); return; }
    if (v instanceof Boolean) { sb.append(v.toString()); return; }
    if (v instanceof Integer || v instanceof Long || v instanceof Short || v instanceof Byte) { sb.append(v); return; }
    if (v instanceof Double || v instanceof Float) {
      double d = ((Number) v).doubleValue();
      if (!Double.isInfinite(d) && !Double.isNaN(d) && d == Math.rint(d) && Math.abs(d) < 1e15) sb.append((long) d);
      else sb.append(d);
      return;
    }
    if (v instanceof Character) { str(String.valueOf(v), sb); return; }
    if (v instanceof CharSequence) { str(v.toString(), sb); return; }
    if (v instanceof char[]) { sb.append('['); boolean f = true; for (char x : (char[]) v) { if (!f) sb.append(','); f = false; str(String.valueOf(x), sb); } sb.append(']'); return; }
    if (v instanceof int[]) { sb.append('['); int[] a = (int[]) v; for (int i = 0; i < a.length; i++) { if (i > 0) sb.append(','); sb.append(a[i]); } sb.append(']'); return; }
    if (v instanceof long[]) { sb.append('['); boolean f = true; for (long x : (long[]) v) { if (!f) sb.append(','); f = false; sb.append(x); } sb.append(']'); return; }
    if (v instanceof double[]) { sb.append('['); boolean f = true; for (double x : (double[]) v) { if (!f) sb.append(','); f = false; ser(x, sb); } sb.append(']'); return; }
    if (v instanceof boolean[]) { sb.append('['); boolean f = true; for (boolean x : (boolean[]) v) { if (!f) sb.append(','); f = false; sb.append(x); } sb.append(']'); return; }
    if (v instanceof Object[]) { sb.append('['); boolean f = true; for (Object x : (Object[]) v) { if (!f) sb.append(','); f = false; ser(x, sb); } sb.append(']'); return; }
    if (v instanceof Iterable) { sb.append('['); boolean f = true; for (Object x : (Iterable<?>) v) { if (!f) sb.append(','); f = false; ser(x, sb); } sb.append(']'); return; }
    if (v instanceof Map) {
      TreeMap<?, ?> tm = new TreeMap<>((Map<?, ?>) v);
      sb.append('{'); boolean f = true;
      for (Map.Entry<?, ?> e : tm.entrySet()) { if (!f) sb.append(','); f = false; str(String.valueOf(e.getKey()), sb); sb.append(':'); ser(e.getValue(), sb); }
      sb.append('}'); return;
    }
    str(String.valueOf(v), sb);
  }
  static void str(String s, StringBuilder sb) {
    sb.append('"');
    for (int i = 0; i < s.length(); i++) {
      char c = s.charAt(i);
      switch (c) {
        case '"': sb.append("\\\"" ); break;
        case '\\\\': sb.append("\\\\\\\\"); break;
        case '\\n': sb.append("\\\\n"); break;
        case '\\r': sb.append("\\\\r"); break;
        case '\\t': sb.append("\\\\t"); break;
        default:
          if (c < 0x20) sb.append(String.format("\\\\u%04x", (int) c)); else sb.append(c);
      }
    }
    sb.append('"');
  }
}

class P {
  private final String s;
  private int i = 0;
  private P(String s) { this.s = s; }
  static Object parse(String src) throws Exception {
    P p = new P(src);
    p.ws();
    Object v = p.val();
    p.ws();
    if (p.i < p.s.length()) throw new RuntimeException("bad json at " + p.i);
    return v;
  }
  void ws() { while (i < s.length() && Character.isWhitespace(s.charAt(i))) i++; }
  Object val() throws Exception {
    if (i >= s.length()) throw new RuntimeException("unexpected end");
    char c = s.charAt(i);
    if (c == 'n') { i += 4; return null; }
    if (c == 't') { i += 4; return Boolean.TRUE; }
    if (c == 'f') { i += 5; return Boolean.FALSE; }
    if (c == '"') return strv();
    if (c == '[') return arrv();
    if (c == '{') return objv();
    return numv();
  }
  String strv() throws Exception {
    StringBuilder sb = new StringBuilder();
    i++;
    while (i < s.length()) {
      char c = s.charAt(i++);
      if (c == '"') return sb.toString();
      if (c == '\\\\') {
        char e = s.charAt(i++);
        switch (e) {
          case 'n': sb.append('\\n'); break;
          case 't': sb.append('\\t'); break;
          case 'r': sb.append('\\r'); break;
          case 'b': sb.append('\\b'); break;
          case 'f': sb.append('\\f'); break;
          case 'u': sb.append((char) Integer.parseInt(s.substring(i, i + 4), 16)); i += 4; break;
          default: sb.append(e);
        }
      } else sb.append(c);
    }
    throw new RuntimeException("unterminated string");
  }
  List<Object> arrv() throws Exception {
    List<Object> l = new ArrayList<>();
    i++;
    ws();
    if (i < s.length() && s.charAt(i) == ']') { i++; return l; }
    while (true) {
      ws();
      l.add(val());
      ws();
      char c = s.charAt(i++);
      if (c == ']') return l;
      if (c != ',') throw new RuntimeException("expected , or ]");
    }
  }
  Map<String, Object> objv() throws Exception {
    Map<String, Object> m = new LinkedHashMap<>();
    i++;
    ws();
    if (i < s.length() && s.charAt(i) == '}') { i++; return m; }
    while (true) {
      ws();
      String k = strv();
      ws();
      if (s.charAt(i++) != ':') throw new RuntimeException("expected :");
      ws();
      m.put(k, val());
      ws();
      char c = s.charAt(i++);
      if (c == '}') return m;
      if (c != ',') throw new RuntimeException("expected , or }");
    }
  }
  Object numv() {
    int st = i;
    while (i < s.length() && "+-0123456789.eE".indexOf(s.charAt(i)) >= 0) i++;
    String t = s.substring(st, i);
    if (t.indexOf('.') < 0 && t.indexOf('e') < 0 && t.indexOf('E') < 0) {
      try { return Long.parseLong(t); } catch (Exception ignored) { }
    }
    return Double.parseDouble(t);
  }
}

class C {
  @SuppressWarnings("unchecked")
  static Object convert(Object v, Type t) throws Exception {
    if (v == null) return null;
    if (t instanceof Class) {
      Class<?> c = (Class<?>) t;
      if (c == int.class || c == Integer.class) return num(v).intValue();
      if (c == long.class || c == Long.class) return num(v).longValue();
      if (c == double.class || c == Double.class) return num(v).doubleValue();
      if (c == float.class || c == Float.class) return num(v).floatValue();
      if (c == short.class || c == Short.class) return num(v).shortValue();
      if (c == byte.class || c == Byte.class) return num(v).byteValue();
      if (c == boolean.class || c == Boolean.class) return v;
      if (c == char.class || c == Character.class) return ((String) v).charAt(0);
      if (c == String.class) return v;
      if (c == int[].class) { List<Object> l = (List<Object>) v; int[] r = new int[l.size()]; for (int i = 0; i < l.size(); i++) r[i] = num(l.get(i)).intValue(); return r; }
      if (c == long[].class) { List<Object> l = (List<Object>) v; long[] r = new long[l.size()]; for (int i = 0; i < l.size(); i++) r[i] = num(l.get(i)).longValue(); return r; }
      if (c == double[].class) { List<Object> l = (List<Object>) v; double[] r = new double[l.size()]; for (int i = 0; i < l.size(); i++) r[i] = num(l.get(i)).doubleValue(); return r; }
      if (c == boolean[].class) { List<Object> l = (List<Object>) v; boolean[] r = new boolean[l.size()]; for (int i = 0; i < l.size(); i++) r[i] = (Boolean) l.get(i); return r; }
      if (c == char[].class) { List<Object> l = (List<Object>) v; char[] r = new char[l.size()]; for (int i = 0; i < l.size(); i++) r[i] = ((String) l.get(i)).charAt(0); return r; }
      if (c == char[][].class) { List<Object> l = (List<Object>) v; char[][] r = new char[l.size()][]; for (int i = 0; i < l.size(); i++) r[i] = (char[]) convert(l.get(i), char[].class); return r; }
      if (c == String[].class) { List<Object> l = (List<Object>) v; String[] r = new String[l.size()]; for (int i = 0; i < l.size(); i++) r[i] = String.valueOf(l.get(i)); return r; }
      if (c == int[][].class) { List<Object> l = (List<Object>) v; int[][] r = new int[l.size()][]; for (int i = 0; i < l.size(); i++) r[i] = (int[]) convert(l.get(i), int[].class); return r; }
      if (c == double[][].class) { List<Object> l = (List<Object>) v; double[][] r = new double[l.size()][]; for (int i = 0; i < l.size(); i++) r[i] = (double[]) convert(l.get(i), double[].class); return r; }
      if (c == boolean[][].class) { List<Object> l = (List<Object>) v; boolean[][] r = new boolean[l.size()][]; for (int i = 0; i < l.size(); i++) r[i] = (boolean[]) convert(l.get(i), boolean[].class); return r; }
      if (c == String[][].class) { List<Object> l = (List<Object>) v; String[][] r = new String[l.size()][]; for (int i = 0; i < l.size(); i++) r[i] = (String[]) convert(l.get(i), String[].class); return r; }
      if (c.isArray()) { List<Object> l = (List<Object>) v; Object[] r = (Object[]) Array.newInstance(c.getComponentType(), l.size()); for (int i = 0; i < l.size(); i++) r[i] = convert(l.get(i), c.getComponentType()); return r; }
      if (Collection.class.isAssignableFrom(c)) {
        List<Object> src = (List<Object>) v;
        List<Object> res = new ArrayList<>();
        for (Object o : src) res.add(o);
        return res;
      }
      return v;
    }
    if (t instanceof ParameterizedType) {
      ParameterizedType p = (ParameterizedType) t;
      Class<?> raw = (Class<?>) p.getRawType();
      if (Collection.class.isAssignableFrom(raw)) {
        Type el = p.getActualTypeArguments()[0];
        List<Object> src = (List<Object>) v;
        List<Object> res = new ArrayList<>();
        for (Object o : src) res.add(convert(o, el));
        return res;
      }
      if (Map.class.isAssignableFrom(raw)) {
        Map<String, Object> src = (Map<String, Object>) v;
        Map<String, Object> res = new LinkedHashMap<>();
        for (Map.Entry<String, Object> e : src.entrySet()) res.put(e.getKey(), convert(e.getValue(), p.getActualTypeArguments()[1]));
        return res;
      }
    }
    return v;
  }
  static Number num(Object v) throws Exception {
    if (v instanceof Number) return (Number) v;
    throw new RuntimeException("Expected a number, got: " + v);
  }
}
`

/** renumber Java compile errors so line numbers match the USER's code */
function renumberJavaStderr(stderr: string, harnessLines: number): string {
  return stderr
    .replace(/^Command failed: .*$/gm, '')
    .replace(/Main\.java:(\d+):/g, (_m, n) => `YourCode:${Math.max(1, Number(n) - harnessLines)}:`)
    .replace(/^error: compilation failed\s*$/gm, '')
    .trim()
}

export type SolveTimeEntry = {
  bestSec: number
  lastSec: number
  attempts: number
  solvedAt: string
  language: string
}
export type SolveTimeMap = Record<string, SolveTimeEntry>

async function readSolveTimes(userId: number): Promise<SolveTimeMap> {
  const row = await db.setting.findUnique({
    where: { userId_key: { userId, key: 'codeSolveTimes' } },
  })
  return safeJson<SolveTimeMap>(row?.value ?? '{}', {})
}

async function upsertSolveTime(
  userId: number,
  key: string,
  sec: number,
  language: string
): Promise<{ entry: SolveTimeEntry; isNewBest: boolean }> {
  const cleanSec = Math.max(0, Math.min(Math.round(sec), 86400))
  const map = await readSolveTimes(userId)
  const prev = map[key]
  const isNewBest = !prev || cleanSec < prev.bestSec
  const entry: SolveTimeEntry = {
    bestSec: prev ? Math.min(prev.bestSec, cleanSec) : cleanSec,
    lastSec: cleanSec,
    attempts: (prev?.attempts ?? 0) + 1,
    solvedAt: new Date().toISOString(),
    language,
  }
  map[key] = entry
  await db.setting.upsert({
    where: { userId_key: { userId, key: 'codeSolveTimes' } },
    create: { userId, key: 'codeSolveTimes', value: JSON.stringify(map) },
    update: { value: JSON.stringify(map) },
  })
  return { entry, isNewBest }
}

/** GET — problem list + my solved ids + per-problem solve times */
export async function GET(req: NextRequest) {
  try {
    const user = await getSessionUser(req)
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const [problems, solves, solveTimes] = await Promise.all([
      db.codeProblem.findMany({ orderBy: [{ order: 'asc' }, { id: 'asc' }] }),
      db.codeSolve.findMany({ where: { userId: user.id }, select: { problemId: true, language: true, solvedAt: true } }),
      readSolveTimes(user.id),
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
        starterJava: p.starterJava,
        lcNum: p.lcNum,
        xp: p.xp,
      })),
      solved: solves.map((s) => ({ problemId: s.problemId, language: s.language, solvedAt: s.solvedAt })),
      solveTimes,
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
    if (!code.trim()) return NextResponse.json({ error: 'Please write some code first' }, { status: 400 })
    if (code.length > MAX_CODE) return NextResponse.json({ error: 'Code too long' }, { status: 400 })
    for (const rx of BLOCKED) {
      if (rx.test(code)) {
        return NextResponse.json({ error: 'Not allowed in sandbox (network/process access blocked)' }, { status: 400 })
      }
    }

    const dir = await mkdtemp(path.join(tmpdir(), 'prepup-code-'))
    try {
      const isJava = language === 'java'
      const ext = language === 'python' ? 'py' : isJava ? 'java' : 'js'
      const fileName = isJava ? 'Main.java' : `main.${ext}`
      const file = path.join(dir, fileName)
      const cmd = language === 'python' ? 'python3' : isJava ? 'java' : 'node'
      const timeoutMs = isJava ? JAVA_TIMEOUT_MS : TIMEOUT_MS

      if (mode === 'run') {
        const stdin = String(body?.stdin ?? '').slice(0, 8000)
        await writeFile(file, code, 'utf8')
        const res = await runProcess(cmd, [file], { cwd: dir, stdin, timeout: timeoutMs })
        return NextResponse.json({
          ok: !res.timedOut && res.code === 0,
          mode: 'run',
          stdout: res.stdout,
          stderr: isJava ? renumberJavaStderr(res.stderr, 0) : res.stderr,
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
        let fullCode: string
        let harnessLines = 0
        if (isJava) {
          const harness = JAVA_HARNESS(problem.functionName, JSON.stringify([{ args }]))
          harnessLines = harness.split('\n').length
          fullCode = `${harness}\n${code}`
        } else {
          const testFile = path.join(dir, 'tests.json')
          await writeFile(testFile, JSON.stringify([{ args }]), 'utf8')
          fullCode =
            language === 'python'
              ? `${code}\n${PY_HARNESS(problem.functionName, testFile)}`
              : `${code}\n${JS_HARNESS(problem.functionName, testFile)}`
        }
        await writeFile(file, fullCode, 'utf8')
        const res = await runProcess(cmd, [file], { cwd: dir, stdin: '', timeout: timeoutMs })
        if (res.timedOut) {
          return NextResponse.json({ ok: false, mode: 'practice', timedOut: true, stderr: `Time limit exceeded (${Math.round(timeoutMs / 1000)}s)`, timeMs: res.timeMs })
        }
        const marker = res.stdout.lastIndexOf('__PREPUP__')
        if (marker === -1) {
          return NextResponse.json({
            ok: false,
            mode: 'practice',
            stderr: isJava
              ? renumberJavaStderr(res.stderr || 'Compilation failed — write your method inside class Solution', harnessLines)
              : res.stderr || 'Execution crashed',
            timeMs: res.timeMs,
          })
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

      let fullCode: string
      let harnessLines = 0
      if (isJava) {
        const harness = JAVA_HARNESS(problem.functionName, JSON.stringify(tests))
        harnessLines = harness.split('\n').length
        fullCode = `${harness}\n${code}`
      } else {
        const testFile = path.join(dir, 'tests.json')
        await writeFile(testFile, JSON.stringify(tests), 'utf8')
        fullCode =
          language === 'python'
            ? `${code}\n${PY_HARNESS(problem.functionName, testFile)}`
            : `${code}\n${JS_HARNESS(problem.functionName, testFile)}`
      }
      await writeFile(file, fullCode, 'utf8')

      const res = await runProcess(cmd, [file], { cwd: dir, stdin: '', timeout: timeoutMs })

      if (res.timedOut) {
        return NextResponse.json({
          ok: false,
          mode: 'submit',
          timedOut: true,
          stderr: `Time limit exceeded (${Math.round(timeoutMs / 1000)}s) — check for an infinite loop`,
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
          stderr: isJava
            ? renumberJavaStderr(res.stderr || 'Compilation failed — write your method inside class Solution', harnessLines)
            : res.stderr || 'Execution crashed (no output returned)',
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
          stderr: 'Failed to parse result — ensure your function returns a standard value',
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
      let solveTime: SolveTimeEntry | null = null
      let isNewBest = false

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
        if (typeof body?.timeTakenSec === 'number' && Number.isFinite(body.timeTakenSec)) {
          const saved = await upsertSolveTime(user.id, `p:${problem.id}`, body.timeTakenSec, language)
          solveTime = saved.entry
          isNewBest = saved.isNewBest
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
        solveTime,
        isNewBest,
      })
    } finally {
      rm(dir, { recursive: true, force: true }).catch(() => {})
    }
  } catch (e) {
    console.error('code POST error', e)
    return NextResponse.json({ error: 'Code run fail' }, { status: 500 })
  }
}

/** PATCH — record stopwatch solve time for scratchpad DSA questions (no CodeProblem) or problem */
export async function PATCH(req: NextRequest) {
  try {
    const user = await getSessionUser(req)
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await req.json().catch(() => null)
    const timeTakenSec = Number(body?.timeTakenSec)
    const language = LANGS.has(String(body?.language ?? '')) ? String(body.language) : 'javascript'
    if (!Number.isFinite(timeTakenSec) || timeTakenSec < 0) {
      return NextResponse.json({ error: 'Invalid timeTakenSec' }, { status: 400 })
    }

    const problemId = body?.problemId ? Number(body.problemId) : null
    const questionId = body?.questionId ? Number(body.questionId) : null
    const key = problemId ? `p:${problemId}` : questionId ? `q:${questionId}` : null
    if (!key) return NextResponse.json({ error: 'problemId or questionId required' }, { status: 400 })

    const { entry, isNewBest } = await upsertSolveTime(user.id, key, timeTakenSec, language)
    return NextResponse.json({ ok: true, key, solveTime: entry, isNewBest })
  } catch (e) {
    console.error('code PATCH error', e)
    return NextResponse.json({ error: 'Failed to save solve time' }, { status: 500 })
  }
}
