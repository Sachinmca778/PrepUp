/* eslint-disable @typescript-eslint/no-require-imports */
/** Report every == and stray-tilde hazard with context, for precise fixing. */
import * as fs from 'node:fs'

const ROOT = '/home/z/my-project/prisma/content'
const FILES = [
  's1','s2','s3','s4','s5','s6','s7','s8','s9','s10',
  'dsa1','dsa2','dsa3','dsa4','dsa5','dsa6','dsa7','dsa8','dsa9','dsa10','dsa11',
]

// Pull all template-literal prose fields per file by simple extraction:
// we evaluate the module and walk the topics, reading answer/answerHi/explanation/explanationHi.
function load(path: string) {
  const mod = require(path)
  for (const k of Object.keys(mod)) {
    const v = mod[k]
    if (Array.isArray(v) && v.length && typeof v[0]?.name === 'string') return v as any[]
  }
  return null
}

type Issue = { file: string; where: string; line: string; kind: string }
const issues: Issue[] = []

function scan(text: string, file: string, where: string) {
  if (!text) return
  const lines = text.split('\n')
  let inFence = false
  for (const line of lines) {
    if (line.trim().startsWith('~~~')) { inFence = !inFence; continue }
    if (inFence) continue
    // count == pairs the way the renderer sees them
    const pairs = line.match(/==[^=\n]+==/g) ?? []
    let consumed = pairs.join('').length
    // leftover == after removing matches
    let rest = line
    for (const p of pairs) rest = rest.replace(p, '\u0000'.repeat(p.length))
    const leftover = (rest.match(/==/g) ?? []).length
    if (leftover > 0) issues.push({ file, where, line, kind: `EQ: ${leftover} unmatched '=='` })
    // tilde check (excluding chips)
    const chips = line.match(/~[^\s~](?:[^~\n]*[^\s~])?~/g) ?? []
    let rest2 = line
    for (const c of chips) rest2 = rest2.replace(c, '\u0000'.repeat(c.length))
    const strayT = (rest2.match(/~/g) ?? []).length
    if (strayT > 0) issues.push({ file, where, line, kind: `TILDE: ${strayT} stray tilde(s)` })
  }
}

for (const f of FILES) {
  const topics = load(`${ROOT}/${f}.ts`)
  if (!topics) continue
  for (const t of topics) {
    t.questions.forEach((q: any, i: number) => {
      const tag = `${f}.ts ${t.name} Q${i + 1}`
      scan(q.answer, f, `${tag} answer`)
      scan(q.answerHi, f, `${tag} answerHi`)
      scan(q.explanation, f, `${tag} explanation`)
      scan(q.explanationHi, f, `${tag} explanationHi`)
      // hint/memoryHook must be marker-free (rendered as plain <p>)
      for (const k of ['hint', 'memoryHook'] as const) {
        const v = q[k]
        if (typeof v === 'string' && /[*]{2}|==|~{1,2}|#{1,4} /.test(v)) {
          issues.push({ file: f, where: `${tag} ${k}`, line: v, kind: 'MARKERS-IN-PLAIN' })
        }
      }
    })
  }
}

console.log(`total issues: ${issues.length}\n`)
for (const is of issues) {
  console.log(`[${is.kind}] ${is.where}`)
  console.log(`   ${is.line.slice(0, 110)}`)
}
