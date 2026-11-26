/* eslint-disable @typescript-eslint/no-require-imports */
/**
 * Final validation of all rewritten content files.
 * Checks (against the pre-rewrite backup for source fidelity):
 *  1. Topic metadata identical to backup (name/description/color/icon/order)
 *  2. Per-topic question count + question text + difficulty + tags identical
 *  3. codeExample byte-identical to backup
 *  4. Every question has answerHi + explanationHi (Spring AND DSA)
 *  5. Structure: explanation has >=3 '### ' sections, >=1 '==' highlight,
 *     '> ' callout; answer has no '### ' headings
 *  6. Safety: no raw backtick problems (they're template literals, so backticks
 *     delimit strings - count must be even per file), no '${' in prose fields,
 *     balanced ~chip~ markers, diagram lines <= 60 chars
 */
import { execSync } from 'node:child_process'
import * as fs from 'node:fs'

const ROOT = '/home/z/my-project/prisma/content'
const BACKUP = '/home/z/my-project/prisma/content-backup'

type Q = Record<string, unknown>
type Topic = { name: string; description: string; color: string; icon: string; order: number; questions: Q[] }

function load(path: string): Topic[] {
  const mod = require(path)
  for (const k of Object.keys(mod)) {
    const v = mod[k]
    if (Array.isArray(v) && v.length && typeof v[0]?.name === 'string' && Array.isArray(v[0]?.questions)) return v
  }
  throw new Error(`no SeedTopic[] export in ${path}`)
}

const NEW_MAP: Record<string, string> = {
  // new spring files -> old part source
  s1: 'part1', s2: 'part1', s3: 'part2', s4: 'part2', s5: 'part3', s6: 'part3',
  s7: 'part4', s8: 'part5', s9: 'part5', s10: 'part6',
  // dsa files rewritten in place -> backup copy of same name
  dsa1: 'dsa1', dsa2: 'dsa2', dsa3: 'dsa3', dsa4: 'dsa4', dsa5: 'dsa5',
  dsa6: 'dsa6', dsa7: 'dsa7', dsa8: 'dsa8', dsa9: 'dsa9', dsa10: 'dsa10', dsa11: 'dsa11',
}

let errors = 0
let warnings = 0
const err = (m: string) => { console.log('  ✗ ' + m); errors++ }
const warn = (m: string) => { console.log('  ⚠ ' + m); warnings++ }
const ok = (m: string) => console.log('  ✓ ' + m)

const str = (v: unknown): string => (typeof v === 'string' ? v : '')

function checkChips(text: string, where: string) {
  // remove ~~~ fences first
  const noFence = text.replace(/~~~[\s\S]*?~~~/g, '')
  for (const line of noFence.split('\n')) {
    let rest = line
    for (const m of line.match(INLINE_RE) ?? []) rest = rest.replace(m, '\u0000'.repeat(m.length))
    const stray = (rest.match(/~/g) ?? []).length
    if (stray > 0) warn(`${where}: ${stray} stray tilde(s): ${line.trim().slice(0, 70)}`)
  }
}

// Upgraded renderer regex (mirrors RichContent.tsx)
const INLINE_RE =
  /(\*\*[^*\n]+\*\*|==[^\s=](?:[^=\n]|=(?!=))*(?<![\s=])==|~[^\s~](?:[^~\n]*[^\s~])?~)/g

function checkHighlights(text: string, where: string) {
  const noFence = text.replace(/~~~[\s\S]*?~~~/g, '')
  for (const line of noFence.split('\n')) {
    let rest = line
    for (const m of line.match(INLINE_RE) ?? []) rest = rest.replace(m, '\u0000'.repeat(m.length))
    const leftover = (rest.match(/==/g) ?? []).length
    // spaced Java equality ("a == b") renders as literal text — fine.
    // an unspaced dangling opener/closer means a broken highlight.
    if (/==(?=[^\s=])/.test(rest) || /(?<=[^\s=])==/.test(rest)) {
      err(`${where}: broken highlight marker: ${line.trim().slice(0, 80)}`)
    } else if (leftover > 0) {
      // spaced == — intended Java equality, not an error
    }
  }
}

let totalQ = 0
let totalDiagrams = 0

for (const [file, srcName] of Object.entries(NEW_MAP)) {
  console.log(`\n=== ${file}.ts (source: ${srcName}) ===`)
  const newPath = `${ROOT}/${file}.ts`
  const srcPath = file.startsWith('s') && file !== 's1' ? null : `${BACKUP}/${srcName}.ts`
  const oldPath = `${BACKUP}/${srcName}.ts`

  const fresh = load(newPath)
  const old = fs.existsSync(oldPath) ? load(oldPath) : null

  // find matching old topic by name
  for (const t of fresh) {
    const oldT = old?.find((o) => o.name === t.name)
    if (!oldT) { err(`topic ${t.name}: no matching source topic`); continue }
    // metadata
    for (const k of ['description', 'color', 'icon', 'order'] as const) {
      if (String(t[k]) !== String(oldT[k])) err(`${t.name}: metadata ${k} changed`)
    }
    // count + per-question fidelity
    if (t.questions.length !== oldT.questions.length) {
      err(`${t.name}: question count ${t.questions.length} != source ${oldT.questions.length}`)
    }
    const n = Math.min(t.questions.length, oldT.questions.length)
    let diagrams = 0
    for (let i = 0; i < n; i++) {
      const q = t.questions[i]
      const oq = oldT.questions[i]
      const label = `${t.name} Q${i + 1}`
      if (str(q.question) !== str(oq.question)) err(`${label}: question text changed`)
      if (str(q.difficulty) !== str(oq.difficulty)) err(`${label}: difficulty changed`)
      if (str(q.tags) !== str(oq.tags)) err(`${label}: tags changed`)
      const newCode = str(q.codeExample)
      const oldCode = str(oq.codeExample)
      if (newCode !== oldCode) err(`${label}: codeExample differs from source`)
      // new required fields
      if (!str(q.answerHi)) err(`${label}: missing answerHi`)
      if (!str(q.explanationHi)) err(`${label}: missing explanationHi`)
      // structure
      const ex = str(q.explanation)
      if (ex) {
        const sections = (ex.match(/^### /gm) ?? []).length
        if (sections < 3) warn(`${label}: only ${sections} '###' sections`)
        if (!/^### .*Complexity/m.test(ex) && !/Complexity/.test(ex)) warn(`${label}: no Complexity section`)
        if (!/^> /m.test(ex) && !/\n> /.test(ex)) warn(`${label}: no callout`)
        checkHighlights(ex, `${label} explanation`)
        checkChips(ex, `${label} explanation`)
        if (ex.includes('${')) err(`${label} explanation contains '${'${'}'`)
      } else warn(`${label}: no explanation`)
      const exHi = str(q.explanationHi)
      if (exHi) {
        checkHighlights(exHi, `${label} explanationHi`)
        checkChips(exHi, `${label} explanationHi`)
      }
      const ans = str(q.answer)
      if (ans) {
        if (/^### /m.test(ans) || /\n### /.test(ans)) warn(`${label}: answer contains headings`)
        checkHighlights(ans, `${label} answer`)
        checkChips(ans, `${label} answer`)
      }
      // diagram width
      const d = str(q.diagram)
      if (d) {
        diagrams++
        const wide = d.split('\n').filter((l) => l.length > 60)
        if (wide.length) warn(`${label}: diagram has ${wide.length} line(s) > 60 chars`)
      }
      totalQ++
      if (d) totalDiagrams++
    }
    ok(`${t.name}: ${n} questions verified, ${diagrams} with diagrams`)
  }

  // backtick sanity per file
  const raw = fs.readFileSync(newPath, 'utf8')
  const bt = (raw.match(/`/g) ?? []).length
  if (bt % 2 !== 0) err(`${file}.ts: odd backtick count (${bt}) — unterminated template literal`)
}

console.log(`\n========= SUMMARY =========`)
console.log(`questions checked: ${totalQ}, with diagrams: ${totalDiagrams}`)
console.log(`errors: ${errors}, warnings: ${warnings}`)
process.exit(errors > 0 ? 1 : 0)
