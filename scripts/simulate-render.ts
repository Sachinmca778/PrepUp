/* eslint-disable @typescript-eslint/no-require-imports */
/**
 * Accurate simulation of RichContent's INLINE_RE on every prose field.
 * Reports rendering breakages a user would actually see:
 *  B1 multi-line highlight (== opener on one line, == closer on a later line)
 *  B2 2+ unmatched '==' on one line (literal markers shown)
 *  B3 false highlight (a highlight match that glued Java '==' comparisons)
 *  B4 2+ stray '~' on one line (false chip spanning text)
 *  B5 single stray '~' (literal tilde visible)
 *  B6 single literal '==' (spaced Java equality — renders as intended, info only)
 *  B7 unclosed highlight opener (literal '==' shown)
 */
import * as fs from 'node:fs'

const ROOT = '/home/z/my-project/prisma/content'
const FILES = [
  's1','s2','s3','s4','s5','s6','s7','s8','s9','s10',
  'dsa1','dsa2','dsa3','dsa4','dsa5','dsa6','dsa7','dsa8','dsa9','dsa10','dsa11',
]

// EXACT copy of the upgraded renderer regex
const INLINE_RE =
  /(\*\*[^*\n]+\*\*|==[^\s=](?:[^=\n]|=(?!=))*(?<![\s=])==|~[^\s~](?:[^~\n]*[^\s~])?~)/g

function load(path: string): any[] | null {
  const mod = require(path)
  for (const k of Object.keys(mod)) {
    const v = mod[k]
    if (Array.isArray(v) && v.length && typeof v[0]?.name === 'string') return v
  }
  return null
}

const report: string[] = []

function stripMarkers(line: string): string {
  let rest = line
  for (const m of line.match(INLINE_RE) ?? []) rest = rest.replace(m, '\u0000'.repeat(m.length))
  return rest
}

function scanField(text: string, file: string, where: string) {
  if (!text) return
  const lines = text.split('\n')
  let inFence = false
  for (let li = 0; li < lines.length; li++) {
    const line = lines[li]
    if (line.trim().startsWith('~~~')) { inFence = !inFence; continue }
    if (inFence) continue

    const rest = stripMarkers(line)
    const eqLeft = (rest.match(/==/g) ?? []).length
    const tildeLeft = (rest.match(/~/g) ?? []).length
    // opener = '==' followed by non-space/non-'=' (only this can start a highlight)
    const hasOpener = /==(?=[^\s=])/.test(rest)
    // closer = '==' preceded by non-space/non-'='
    const hasCloser = /(?<=[^\s=])==/.test(rest)

    if (eqLeft >= 1 && hasOpener) {
      // is it closed on this line? then it's a matched highlight already — rest wouldn't have it.
      // opener not closed here -> look for a closer in the next 3 lines
      let partner = -1
      for (let k = li + 1; k < Math.min(li + 4, lines.length); k++) {
        const l2 = lines[k]
        if (l2.trim().startsWith('~~~')) break
        const r2 = stripMarkers(l2)
        if (/(?<=[^\s=])==/.test(r2)) { partner = k; break }
      }
      if (partner >= 0) {
        report.push(`B1|${file}|${where}|lines ${li + 1}-${partner + 1} multi-line highlight:\n    OPEN : ${line.slice(0, 100)}\n    CLOSE: ${lines[partner].slice(0, 100)}`)
        li = partner
      } else {
        report.push(`B7|${file}|${where}|line ${li + 1} unclosed highlight opener: ${line.trim().slice(0, 90)}`)
      }
    } else if (eqLeft >= 2) {
      const falseHi = (line.match(INLINE_RE) ?? []).filter((t) => t.startsWith('==') && / == /.test(t))
      if (falseHi.length) report.push(`B3|${file}|${where}|line ${li + 1} FALSE HIGHLIGHT '${falseHi[0].slice(0, 60)}' in: ${line.trim().slice(0, 90)}`)
      else report.push(`B2|${file}|${where}|line ${li + 1} ${eqLeft} unmatched '==': ${line.trim().slice(0, 90)}`)
    } else if (eqLeft === 1) {
      // spaced Java equality like "m == m" — renders as literal, intended
      report.push(`B6|${file}|${where}|line ${li + 1} literal '==' (Java equality, ok): ${line.trim().slice(0, 80)}`)
    }

    if (tildeLeft >= 2) report.push(`B4|${file}|${where}|line ${li + 1} ${tildeLeft} stray tildes (false chip risk): ${line.trim().slice(0, 90)}`)
    else if (tildeLeft === 1) report.push(`B5|${file}|${where}|line ${li + 1} stray tilde: ${line.trim().slice(0, 90)}`)
  }
}

for (const f of FILES) {
  const topics = load(`${ROOT}/${f}.ts`)
  if (!topics) continue
  for (const t of topics) {
    t.questions.forEach((q: any, i: number) => {
      const tag = `${f}.ts ${t.name} Q${i + 1}`
      scanField(q.answer, f, `${tag} answer`)
      scanField(q.answerHi, f, `${tag} answerHi`)
      scanField(q.explanation, f, `${tag} explanation`)
      scanField(q.explanationHi, f, `${tag} explanationHi`)
    })
  }
}

fs.writeFileSync('/tmp/render-issues.txt', report.join('\n') + '\n')
const counts: Record<string, number> = {}
for (const r of report) { const k = r.split('|')[0]; counts[k] = (counts[k] ?? 0) + 1 }
console.log('Breakage counts:', JSON.stringify(counts))
console.log(`total: ${report.length} (details in /tmp/render-issues.txt)`)
