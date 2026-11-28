/**
 * Import System Design series files 06-25 (20 files) as topics 82-101.
 *
 * - Answers kept VERBATIM from the markdown files (drop the standalone
 *   "**Answer:**" label, trim blank / `---` edges).
 * - The "## 🏛️ High-Level Architecture" section becomes the FIRST card of
 *   each topic (its fenced ASCII diagram renders as a mono block).
 * - The "> **Important Concepts:**" line becomes the topic description.
 * - LaTeX math (`$...$` / `$$...$$`) is converted to readable unicode
 *   (≈, ×, Σ, →, sub/superscripts, \frac -> a/b, \text stripped) so it
 *   renders cleanly in RichContent. Code fences and `inline code` spans
 *   are never touched.
 *
 * Idempotent: topics that already exist (by name) are skipped.
 */
import fs from 'node:fs'
import path from 'node:path'
import { PrismaClient } from '@prisma/client'

const ROOT = '/home/z/my-project'
const UPLOAD = path.join(ROOT, 'upload')
const p = new PrismaClient()

const SD = { category: 'System Design & Architecture', icon: 'network', color: 'sky' }

const FILES = [
  { file: '06-URL-Shortener.md', name: '82. URL Shortener Design', order: 82, slug: 'sd-url-shortener', ...SD },
  { file: '07-WhatsApp-Chat-Application.md', name: '83. WhatsApp Chat Design', order: 83, slug: 'sd-whatsapp', ...SD },
  { file: '08-Instagram-Design.md', name: '84. Instagram Design', order: 84, slug: 'sd-instagram', ...SD },
  { file: '09-YouTube-Video-Streaming.md', name: '85. YouTube Video Streaming Design', order: 85, slug: 'sd-youtube', ...SD },
  { file: '10-Twitter-News-Feed.md', name: '86. Twitter News Feed Design', order: 86, slug: 'sd-twitter', ...SD },
  { file: '11-Rate-Limiter.md', name: '87. Distributed Rate Limiter', order: 87, slug: 'sd-rate-limiter', ...SD },
  { file: '12-Notification-System.md', name: '88. Notification System Design', order: 88, slug: 'sd-notification', ...SD },
  { file: '13-Google-Drive-File-Storage.md', name: '89. Google Drive File Storage Design', order: 89, slug: 'sd-google-drive', ...SD },
  { file: '14-Ecommerce-Amazon.md', name: '90. E-Commerce Platform Design (Amazon)', order: 90, slug: 'sd-ecommerce', ...SD },
  { file: '15-Payment-Gateway.md', name: '91. Payment Gateway Design', order: 91, slug: 'sd-payment-gateway', ...SD },
  { file: '16-Uber-Ola-Ride-Hailing.md', name: '92. Uber Ride-Hailing Design', order: 92, slug: 'sd-uber', ...SD },
  { file: '17-Netflix-Video-Streaming.md', name: '93. Netflix Video Streaming Design', order: 93, slug: 'sd-netflix', ...SD },
  { file: '18-BookMyShow-Ticket-Booking.md', name: '94. BookMyShow Ticket Booking Design', order: 94, slug: 'sd-bookmyshow', ...SD },
  { file: '19-Swiggy-Zomato-Food-Delivery.md', name: '95. Food Delivery Design (Swiggy/Zomato)', order: 95, slug: 'sd-food-delivery', ...SD },
  { file: '20-Google-Search-Engine.md', name: '96. Google Search Engine Design', order: 96, slug: 'sd-google-search', ...SD },
  { file: '21-Distributed-Cache-Redis.md', name: '97. Distributed Cache (Redis)', order: 97, slug: 'sd-cache-redis', ...SD },
  { file: '22-Distributed-Logging-Monitoring.md', name: '98. Distributed Logging & Monitoring', order: 98, slug: 'sd-logging', ...SD },
  { file: '23-API-Gateway-Design.md', name: '99. API Gateway Design', order: 99, slug: 'sd-api-gateway', ...SD },
  { file: '24-Distributed-Job-Scheduler.md', name: '100. Distributed Job Scheduler', order: 100, slug: 'sd-job-scheduler', ...SD },
  { file: '25-Hotel-Reservation-System.md', name: '101. Hotel Reservation System Design', order: 101, slug: 'sd-hotel', ...SD },
]

// ---------------------------------------------------------------- math ----

const SYMBOLS = [
  ['\\Rightarrow', '⇒'], ['\\rightarrow', '→'], ['\\leftarrow', '←'],
  ['\\leftrightarrow', '↔'], ['\\approx', '≈'], ['\\times', '×'],
  ['\\pm', '±'], ['\\cdot', '·'], ['\\sum', 'Σ'], ['\\prod', '∏'],
  ['\\langle', '<'], ['\\rangle', '>'], ['\\gg', '>>'], ['\\ll', '<<'],
  ['\\leq', '≤'], ['\\geq', '≥'], ['\\neq', '≠'], ['\\equiv', '≡'],
  ['\\infty', '∞'], ['\\lambda', 'λ'], ['alpha', 'α'], ['\\beta', 'β'],
  ['\\mu', 'μ'], ['\\sigma', 'σ'], ['\\delta', 'δ'], ['\\pi', 'π'],
  ['\\le', '≤'], ['\\ge', '≥'], ['\\ne', '≠'], ['\\to', '→'],
  ['\\%', '%'], ['\\_', '_'], ['\\&', '&'], ['\\{', '{'], ['\\}', '}'],
  ['\\,', ' '], ['\\;', ' '], ['\\!', ''], ['\\ ', ' '],
  ['\\min', 'min'], ['\\max', 'max'], ['\\log', 'log'],
]

function wrapFracArg(x) {
  x = x.trim()
  if (!x) return x
  if (x.startsWith('(') && x.endsWith(')')) return x
  if (/^[\w.,%^_+\-]+$/.test(x)) return x // simple token: 10^6, dt, 500
  return `(${x})`
}

/** Convert the INSIDE of a single $...$ / $$...$$ math span to unicode text. */
function convertMathInner(t) {
  let prev
  do {
    prev = t
    t = t.replace(/\\(?:text|mathbf|mathrm|mathit|textbf|operatorname)\{([^{}]*)\}/g, '$1')
    t = t.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, (_, a, b) => `${wrapFracArg(a)}/${wrapFracArg(b)}`)
    t = t.replace(/\\sqrt\{([^{}]*)\}/g, '√($1)')
    t = t.replace(/\^\{([^{}]*)\}/g, '^$1')
    t = t.replace(/_\{([^{}]*)\}/g, '_$1')
  } while (t !== prev)
  t = t.replace(/\\pmod\s+([A-Za-z0-9]+)/g, ' mod $1')
  for (const [cmd, sym] of SYMBOLS) t = t.split(cmd).join(sym)
  return t.replace(/ {2,}/g, ' ').trim()
}

/** Convert one line (outside code fences): protect `inline code`, convert math. */
function convertLine(line) {
  const parts = line.split(/(`[^`]*`)/g)
  return parts
    .map((part) => {
      if (part.startsWith('`') && part.endsWith('`') && part.length > 2) return part
      return part
        .replace(/\$\$([^$]+)\$\$/g, (_, m) => convertMathInner(m))
        .replace(/\$([^$]+)\$/g, (_, m) => convertMathInner(m))
    })
    .join('')
}

/** Convert a whole body: skip fenced blocks, convert everything else. */
function convertBody(text) {
  let inFence = false
  return text
    .split('\n')
    .map((line) => {
      if (/^\s*```/.test(line)) {
        inFence = !inFence
        return line
      }
      if (inFence) return line
      return convertLine(line)
    })
    .join('\n')
}

export { convertBody, convertLine, convertMathInner }

// -------------------------------------------------------------- parsing ----

function trimEdges(lines) {
  let start = 0
  let end = lines.length - 1
  const junk = (l) => !l.trim() || /^\s*---+\s*$/.test(l)
  while (start <= end && junk(lines[start])) start++
  while (end >= start && junk(lines[end])) end--
  return lines.slice(start, end + 1)
}

function cleanBody(raw) {
  const lines = raw.replace(/\r\n/g, '\n').split('\n')
  let i = 0
  while (i < lines.length && !lines[i].trim()) i++
  if (i < lines.length && /^\*\*Answer:?\*\*\s*$/i.test(lines[i].trim())) i++
  return trimEdges(lines).join('\n')
}

function parseFile(meta) {
  const src = fs.readFileSync(path.join(UPLOAD, meta.file), 'utf8')
  const lines = src.replace(/\r\n/g, '\n').split('\n')

  const conceptsLine = lines.find((l) => l.trim().startsWith('> **Important Concepts:**'))
  const description = conceptsLine
    ? conceptsLine.trim().replace(/^>\s*/, '').replace(/\*\*/g, '')
    : ''

  const questions = []
  let cur = null
  let arch = null
  let mode = 'idle' // idle | arch | q

  for (const line of lines) {
    if (/^##\s+.*High-Level Architecture\s*$/.test(line.trimEnd())) {
      if (cur) questions.push(cur), (cur = null)
      arch = []
      mode = 'arch'
      continue
    }
    if (/^##\s+/.test(line)) {
      // any other H2 section (e.g. "🎯 Top 10 ...") ends the architecture block
      if (mode === 'arch') mode = 'after'
      if (cur) questions.push(cur), (cur = null)
      else cur = null
      mode = cur ? 'q' : mode === 'q' ? 'after' : mode
      continue
    }
    const qm = line.match(/^###\s+Q\d+:\s*(.+?)\s*$/)
    if (qm) {
      if (cur) questions.push(cur)
      cur = { question: qm[1], body: [] }
      mode = 'q'
      continue
    }
    if (mode === 'arch' && arch) arch.push(line)
    else if (mode === 'q' && cur) cur.body.push(line)
  }
  if (cur) questions.push(cur)

  const out = []
  if (arch && arch.some((l) => l.trim())) {
    out.push({
      question: '🏛️ High-Level Architecture — end-to-end flow',
      answer: convertBody(trimEdges(arch).join('\n')),
      tags: `${meta.slug}, architecture`,
      difficulty: 'EASY',
    })
  }
  for (const q of questions) {
    out.push({
      question: convertLine(q.question),
      answer: convertBody(cleanBody(q.body.join('\n'))),
      tags: `${meta.slug}, system-design, interview-prep`,
      difficulty: 'MEDIUM',
    })
  }
  return { ...meta, description, questions: out }
}

// ----------------------------------------------------------- validation ----

const warnings = []
function validate(meta, parsed) {
  const expect = 11
  if (parsed.questions.length !== expect)
    warnings.push(`${meta.file}: expected ${expect} cards, got ${parsed.questions.length}`)
  if (!parsed.description) warnings.push(`${meta.file}: missing "Important Concepts" line`)
  parsed.questions.forEach((q, i) => {
    const fenceCount = (q.answer.match(/^\s*```/gm) || []).length
    if (fenceCount % 2 !== 0)
      warnings.push(`${meta.file} card#${i} ("${q.question.slice(0, 40)}"): UNBALANCED code fence`)
    // leftover latex outside fences / inline code
    let inFence = false
    q.answer.split('\n').forEach((line, ln) => {
      if (/^\s*```/.test(line)) {
        inFence = !inFence
        return
      }
      if (inFence) return
      const outside = line.split(/(`[^`]*`)/g).filter((s) => !(s.startsWith('`') && s.endsWith('`') && s.length > 2))
      for (const seg of outside) {
        if (/\$[^$]*\$/.test(seg))
          warnings.push(`${meta.file} card#${i} line ${ln}: leftover math "$": ${seg.trim().slice(0, 90)}`)
        if (/\\(text|frac|approx|times|pmod|rightarrow|sum|langle)/.test(seg))
          warnings.push(`${meta.file} card#${i} line ${ln}: leftover \\command: ${seg.trim().slice(0, 90)}`)
      }
    })
  })
}

// ----------------------------------------------------------------- main ----

const DRY = process.argv.includes('--dry')

async function main() { /* eslint-disable-next-line */
  const parsedAll = []
  for (const meta of FILES) {
    const parsed = parseFile(meta)
    validate(meta, parsed)
    parsedAll.push(parsed)
    console.log(
      `${DRY ? '[dry] ' : ''}${meta.file} -> "${meta.name}": ${parsed.questions.length} cards ` +
        `(arch: ${parsed.questions[0]?.question.startsWith('🏛️') ? 'yes' : 'NO!'}, desc: ${parsed.description ? 'yes' : 'NO'})`
    )
  }

  if (warnings.length) {
    console.log('\n======== WARNINGS ========')
    warnings.forEach((w) => console.log('  ⚠ ' + w))
    console.log(`(${warnings.length} warnings)`)
    if (process.argv.includes('--strict')) process.exit(1)
  } else {
    console.log('\nNo validation warnings.')
  }

  if (DRY) return

  for (const meta of FILES) {
    const existing = await p.topic.findFirst({ where: { name: meta.name } })
    if (existing) {
      console.log(`SKIP (exists): ${meta.name} #${existing.id}`)
      continue
    }
    const parsed = parsedAll.find((x) => x.file === meta.file)
    const topic = await p.topic.create({
      data: {
        name: parsed.name,
        description: parsed.description,
        color: meta.color,
        icon: meta.icon,
        order: meta.order,
        category: meta.category,
        questions: {
          create: parsed.questions.map((q) => ({
            question: q.question,
            answer: q.answer,
            tags: q.tags,
            difficulty: q.difficulty,
          })),
        },
      },
    })
    console.log(`CREATED #${topic.id} "${topic.name}" — ${parsed.questions.length} questions`)
  }

  const topics = await p.topic.count()
  const total = await p.question.count()
  const sd = await p.topic.count({ where: { category: 'System Design & Architecture' } })
  console.log(`\nDB now: ${topics} topics, ${total} questions (System Design & Architecture: ${sd} topics)`)
}

// only auto-run when executed directly (not when imported by tests)
if (process.argv[1] && import.meta.url === new URL('file://' + process.argv[1]).href) {
  main()
    .catch((e) => {
      console.error(e)
      process.exitCode = 1
    })
    .finally(() => p.$disconnect())
}
