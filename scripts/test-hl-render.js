// Test the EXACT applyUserHl + parseInlineSegs logic from RichContent.tsx
// against the real data from the DB (Q1671 answer + saved highlights)

const INLINE_RE =
  /(\*\*[^*\n]+\*\*|==[^\s=](?:[^=\n]|=(?!=))*(?<![\s=])==|~[^\s~](?:[^~\n]*[^\s~])?~)/g

function parseInlineSegs(text) {
  const parts = text.split(INLINE_RE).filter((p) => p !== '')
  const segs = []
  for (const p of parts) {
    if (p.length > 4 && p.startsWith('**') && p.endsWith('**')) {
      segs.push({ text: p.slice(2, -2), cls: 'bold' })
    } else if (p.length > 4 && p.startsWith('==') && p.endsWith('==')) {
      segs.push({ text: p.slice(2, -2), cls: 'em' })
    } else if (p.length > 2 && p.startsWith('~') && p.endsWith('~')) {
      segs.push({ text: p.slice(1, -1), cls: 'code' })
    } else {
      segs.push({ text: p, cls: 'plain' })
    }
  }
  return segs
}

function applyUserHlFixed(segs, hls) {
  if (!hls.length || !segs.length) return segs
  const full = segs.map((s) => s.text).join('')
  if (!full) return segs

  const mapIdx = []
  let norm = ''
  for (let i = 0; i < full.length; i++) {
    const ch = full[i]
    if (/\s/.test(ch)) {
      if (norm.length && norm[norm.length - 1] === ' ') continue
      norm += ' '
      mapIdx.push(i)
    } else {
      norm += ch
      mapIdx.push(i)
    }
  }
  mapIdx.push(full.length)

  const ranges = []
  for (const hl of [...hls].sort((a, b) => b.text.length - a.text.length)) {
    const needle = hl.text.replace(/\s+/g, ' ').trim()
    if (needle.length < 2) continue
    const ni = norm.indexOf(needle)
    if (ni === -1) continue
    const start = mapIdx[ni]
    const end = mapIdx[ni + needle.length - 1] + 1
    if (ranges.some((r) => start < r.end && end > r.start)) continue
    ranges.push({ start, end, hl })
  }
  if (!ranges.length) return segs

  const out = []
  let pos = 0
  for (const s of segs) {
    const sEnd = pos + s.text.length
    const hits = ranges.filter((r) => r.start < sEnd && r.end > pos).sort((a, b) => a.start - b.start)
    if (hits.length) {
      let cursor = pos
      for (const r of hits) {
        const rStart = Math.max(r.start, pos)
        const rEnd = Math.min(r.end, sEnd)
        if (rStart > cursor) out.push({ text: full.slice(cursor, rStart), cls: s.cls })
        out.push({ text: full.slice(rStart, rEnd), cls: s.cls, userHl: r.hl })
        cursor = rEnd
      }
      if (cursor < sEnd) out.push({ text: full.slice(cursor, sEnd), cls: s.cls })
    } else {
      out.push(s)
    }
    pos = sEnd // ← THE FIX: always advance
  }
  return out
}

function applyUserHlBroken(segs, hls) {
  if (!hls.length || !segs.length) return segs
  const full = segs.map((s) => s.text).join('')
  if (!full) return segs

  const mapIdx = []
  let norm = ''
  for (let i = 0; i < full.length; i++) {
    const ch = full[i]
    if (/\s/.test(ch)) {
      if (norm.length && norm[norm.length - 1] === ' ') continue
      norm += ' '
      mapIdx.push(i)
    } else {
      norm += ch
      mapIdx.push(i)
    }
  }
  mapIdx.push(full.length)

  const ranges = []
  for (const hl of [...hls].sort((a, b) => b.text.length - a.text.length)) {
    const needle = hl.text.replace(/\s+/g, ' ').trim()
    if (needle.length < 2) continue
    const ni = norm.indexOf(needle)
    if (ni === -1) continue
    const start = mapIdx[ni]
    const end = mapIdx[ni + needle.length - 1] + 1
    if (ranges.some((r) => start < r.end && end > r.start)) continue
    ranges.push({ start, end, hl })
  }
  if (!ranges.length) return segs

  const out = []
  let pos = 0
  for (const s of segs) {
    const sEnd = pos + s.text.length
    const hits = ranges.filter((r) => r.start < sEnd && r.end > pos).sort((a, b) => a.start - b.start)
    if (!hits.length) {
      out.push(s)
      continue
    }
    let cursor = pos
    for (const r of hits) {
      const rStart = Math.max(r.start, pos)
      const rEnd = Math.min(r.end, sEnd)
      if (rStart > cursor) out.push({ text: full.slice(cursor, rStart), cls: s.cls })
      out.push({ text: full.slice(rStart, rEnd), cls: s.cls, userHl: r.hl })
      cursor = rEnd
    }
    if (cursor < sEnd) out.push({ text: full.slice(cursor, sEnd), cls: s.cls })
    pos = sEnd
  }
  return out
}

// ---- real data from DB ----
const bullet = '~saveAndFlush()~: same, plus pushes the SQL **right now** — for generated ids or native queries mid-transaction'
const hls = [
  { id: 15, text: 'JPA — marks for insert', color: 'yellow' },
  { id: 16, text: 'same, plus pushes th', color: 'yellow' },
]

const segs = parseInlineSegs(bullet)
console.log('PARSED SEGS:')
segs.forEach((s, i) => console.log(`  [${i}] ${s.cls.padEnd(5)} ${JSON.stringify(s.text)}`))

// ---- debug the range computation ----
{
  const segs = parseInlineSegs(bullet)
  const full = segs.map((s) => s.text).join('')
  const mapIdx = []
  let norm = ''
  for (let i = 0; i < full.length; i++) {
    const ch = full[i]
    if (/\s/.test(ch)) {
      if (norm.length && norm[norm.length - 1] === ' ') continue
      norm += ' '
      mapIdx.push(i)
    } else {
      norm += ch
      mapIdx.push(i)
    }
  }
  mapIdx.push(full.length)
  const needle = 'same, plus pushes th'
  const ni = norm.indexOf(needle)
  console.log('--- RANGE DEBUG ---')
  console.log('full.length:', full.length, '| norm.length:', norm.length, '| mapIdx.length:', mapIdx.length)
  console.log('norm === full:', norm === full)
  console.log('ni (norm index of needle):', ni)
  console.log('start = mapIdx[ni]:', mapIdx[ni])
  console.log('end = mapIdx[ni + needle.length - 1] + 1:', mapIdx[ni + needle.length - 1] + 1)
  // show mapIdx around the interesting area
  console.log('mapIdx[14..40]:', mapIdx.slice(14, 41).join(','))
  console.log('norm[14..40]:', JSON.stringify(norm.slice(14, 41)))
  console.log('full[14..40]:', JSON.stringify(full.slice(14, 41)))
  // check for double spaces in full
  const ds = []
  for (let i = 0; i < full.length - 1; i++) if (full[i] === ' ' && full[i + 1] === ' ') ds.push(i)
  console.log('double-space positions in full:', ds)
  // non-breaking / unusual whitespace?
  const ws = new Set()
  for (const ch of full) if (/\s/.test(ch)) ws.add('U+' + ch.codePointAt(0).toString(16))
  console.log('whitespace chars in full:', [...ws])
}

console.log('================= BROKEN (current) =================')
const outBroken = applyUserHlBroken(segs, [hls[1]])
outBroken.forEach((s, i) =>
  console.log(`  [${i}] ${s.cls.padEnd(5)} ${s.userHl ? 'MARK' : '    '} ${JSON.stringify(s.text)}`)
)
console.log('JOINED:', JSON.stringify(outBroken.map((s) => s.text).join('')))

console.log('\n================= FIXED =================')
const out = applyUserHlFixed(segs, hls)
out.forEach((s, i) =>
  console.log(`  [${i}] ${s.cls.padEnd(5)} ${s.userHl ? 'MARK' : '    '} ${JSON.stringify(s.text)}`)
)
const joined = out.map((s) => s.text).join('')
const original = segs.map((s) => s.text).join('')
console.log('JOINED :', JSON.stringify(joined))
console.log('ORIGINAL:', JSON.stringify(original))
console.log('\nFIXED joined text === original rendered text (no duplication/loss)?', joined === original)
const marked = out.filter((s) => s.userHl).map((s) => s.text).join('')
console.log('Marked text:', JSON.stringify(marked))
console.log('Covers the saved needle exactly?', marked === 'same, plus pushes th' || marked === 'JPA — marks for insert')

// also test the persist bullet with highlight 15
console.log('\n--- persist bullet with hl 15 (JPA — marks for insert) ---')
const bullet2 = '~persist()~: pure JPA — marks for insert, no extra SELECT'
const segs2 = parseInlineSegs(bullet2)
const out2 = applyUserHlFixed(segs2, hls)
console.log('JOINED :', JSON.stringify(out2.map((s) => s.text).join('')))
console.log('ORIGINAL:', JSON.stringify(segs2.map((s) => s.text).join('')))
console.log('identical (no dup/loss)?', out2.map((s) => s.text).join('') === segs2.map((s) => s.text).join(''))
out2.filter((s) => s.userHl).forEach((s) => console.log('MARK:', JSON.stringify(s.text)))

// JRE case (bold first seg) from screenshot 2
console.log('\n--- JRE bullet (bold first seg) ---')
const bullet3 = '**JRE** — runtime: JVM + core libraries → to *run* apps'
const segs3 = parseInlineSegs(bullet3)
const out3 = applyUserHlFixed(segs3, [{ id: 99, text: 'runtime: JVM +', color: 'yellow' }])
console.log('JOINED :', JSON.stringify(out3.map((s) => s.text).join('')))
console.log('ORIGINAL:', JSON.stringify(segs3.map((s) => s.text).join('')))
console.log('identical (no dup/loss)?', out3.map((s) => s.text).join('') === segs3.map((s) => s.text).join(''))
out3.forEach((s, i) => console.log(`  [${i}] ${s.cls.padEnd(5)} ${s.userHl ? 'MARK' : '    '} ${JSON.stringify(s.text)}`))

// edge: highlight that starts INSIDE the first segment
console.log('\n--- highlight starting inside first seg (code chip) ---')
const out4 = applyUserHlFixed(segs, [{ id: 98, text: 'saveAndFlush()', color: 'blue' }])
console.log('JOINED:', JSON.stringify(out4.map((s) => s.text).join('')))
console.log('identical?', out4.map((s) => s.text).join('') === original)
out4.forEach((s, i) => console.log(`  [${i}] ${s.cls.padEnd(5)} ${s.userHl ? 'MARK' : '    '} ${JSON.stringify(s.text)}`))
