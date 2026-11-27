/**
 * Independent verbatim audit: for every question in interview-guides.json,
 * re-extract the segment from the source markdown between the question header
 * and the next section, drop the "**Answer:**" label, and compare WORDS
 * (whitespace-normalized) with the stored answer. Reports any mismatch.
 */
import fs from 'node:fs'
import path from 'node:path'
const ROOT = '/home/z/my-project'
const UPLOAD = path.join(ROOT, 'upload')
const { topics } = JSON.parse(fs.readFileSync(ROOT + '/prisma/content/interview-guides.json', 'utf8'))

const words = (s) => s.replace(/\s+/g, ' ').trim().split(' ').filter(Boolean)

let checked = 0, bad = 0
for (const t of topics) {
  const src = fs.readFileSync(path.join(UPLOAD, t.file), 'utf8')
  const lines = src.replace(/\r\n/g, '\n').split('\n')
  // find section starts: "## Qn:" or "## Yaad"
  const starts = []
  for (let i = 0; i < lines.length; i++) {
    if (/^##\s+Q\d+:/.test(lines[i]) || /^##\s+Yaad Rakhne Wali Baatein\s*$/.test(lines[i])) starts.push(i)
  }
  starts.push(lines.length)
  for (let s = 0; s < starts.length - 1; s++) {
    const head = lines[starts[s]].trim()
    const segLines = lines.slice(starts[s] + 1, starts[s + 1])
    // drop first **Answer:** label line
    let i = 0
    while (i < segLines.length && !segLines[i].trim()) i++
    if (i < segLines.length && /^\*\*Answer:?\*\*\s*$/i.test(segLines[i].trim())) i++
    const expectedWords = words(segLines.slice(i).join('\n'))
    const isRev = /Yaad Rakhne/.test(head)
    const qTitle = isRev ? 'Yaad Rakhne Wali Baatein' : head.replace(/^##\s+Q\d+:\s*/, '')
    const q = t.questions.find((x) => x.question === qTitle)
    if (!q) { console.log(`MISSING in JSON: [${t.name}] ${qTitle.slice(0,60)}`); bad++; continue }
    const gotWords = words(q.answer)
    checked++
    if (JSON.stringify(expectedWords) !== JSON.stringify(gotWords)) {
      bad++
      // find first diff
      let d = 0
      while (d < Math.min(expectedWords.length, gotWords.length) && expectedWords[d] === gotWords[d]) d++
      console.log(`MISMATCH [${t.name}] "${qTitle.slice(0,50)}" @word ${d}: expected "${expectedWords[d]}" got "${gotWords[d]}" (${expectedWords.length} vs ${gotWords.length} words)`)
    }
  }
}
console.log(`Audited ${checked} answers against source files. Mismatches: ${bad}`)
