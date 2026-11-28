/**
 * Seed the 16 new "System Design" deep-dive topics (Reddit, LinkedIn,
 * Telegram, Discord, Slack, Quora, Snapchat, Facebook, Razorpay, Paytm,
 * UPI, Amazon Inventory, Coupon, Shopping Cart, Stock Trading, Banking)
 * from the uploaded markdown files.
 *
 * Each file: 1 topic + 10 deep Q&A questions. The Q1 answer also carries
 * the topic's high-level architecture diagram, and the topic description
 * carries the "Important Concepts" line.
 *
 * LaTeX math ($..$ / $$..$$) is converted to readable plain text because
 * the in-app RichContent renderer is markdown-ish (no KaTeX).
 *
 * Idempotent: topics that already exist (by name) are skipped.
 * Usage: node scripts/seed-system-design-2.js [--dry-run]
 */
const fs = require('fs')
const path = require('path')
const { PrismaClient } = require('@prisma/client')
const db = new PrismaClient()

const UPLOAD_DIR = path.join(__dirname, '..', 'upload')
const CATEGORY = 'System Design & Architecture'

const FILES = [
  { file: '01-Reddit.md', name: 'Reddit System Design', color: 'rose', icon: 'globe', slug: 'reddit' },
  { file: '02-LinkedIn.md', name: 'LinkedIn System Design', color: 'cyan', icon: 'briefcase', slug: 'linkedin' },
  { file: '03-Telegram.md', name: 'Telegram System Design', color: 'teal', icon: 'globe', slug: 'telegram' },
  { file: '04-Discord.md', name: 'Discord System Design', color: 'violet', icon: 'layers', slug: 'discord' },
  { file: '05-Slack.md', name: 'Slack System Design', color: 'fuchsia', icon: 'pen', slug: 'slack' },
  { file: '06-Quora.md', name: 'Quora System Design', color: 'orange', icon: 'brain', slug: 'quora' },
  { file: '07-Snapchat.md', name: 'Snapchat System Design', color: 'amber', icon: 'globe', slug: 'snapchat' },
  { file: '08-Facebook.md', name: 'Facebook System Design', color: 'cyan', icon: 'layers', slug: 'facebook' },
  { file: '09-Razorpay.md', name: 'Razorpay Payment Gateway Design', color: 'emerald', icon: 'calculator', slug: 'razorpay' },
  { file: '10-Paytm-Wallet.md', name: 'Paytm Wallet System Design', color: 'cyan', icon: 'calculator', slug: 'paytm-wallet' },
  { file: '11-UPI-Payment-System.md', name: 'UPI Payment System Design', color: 'emerald', icon: 'briefcase', slug: 'upi' },
  { file: '12-Amazon-Inventory.md', name: 'Amazon Inventory System Design', color: 'amber', icon: 'file', slug: 'amazon-inventory' },
  { file: '13-Coupon-Management.md', name: 'Coupon Management System Design', color: 'rose', icon: 'check-circle', slug: 'coupon-management' },
  { file: '14-Shopping-Cart.md', name: 'Shopping Cart System Design', color: 'violet', icon: 'briefcase', slug: 'shopping-cart' },
  { file: '15-Stock-Trading-Platform.md', name: 'Stock Trading Platform Design', color: 'emerald', icon: 'binary', slug: 'stock-trading' },
  { file: '16-Banking-System.md', name: 'Core Banking System Design', color: 'teal', icon: 'shield', slug: 'banking' },
]

// ---------------- LaTeX → readable plain text ----------------

function latexToText(src) {
  let s = src
  // Multi-pass: nested constructs like \frac{t_{\text{epoch}} - t_0}{45000}
  // need \text → sub → frac across successive passes.
  for (let pass = 0; pass < 4; pass++) {
    const before = s

    // \text{...} / \mathrm{...} / \mathbf{...} → inner content (repeat for nesting)
    for (let i = 0; i < 4; i++) {
      s = s.replace(/\\(?:text|mathrm|mathbf|mathit)\{([^{}]*)\}/g, '$1')
    }
    // \frac{a}{b} → (a) / (b)
    s = s.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '($1) / ($2)')
    // \log_{10} → log₁₀ (unicode subscript); generic _{...} → _content
    s = s.replace(/\\log_\{?10\}?/g, 'log₁₀')
    s = s.replace(/\\log/g, 'log')
    // \sum → Σ
    s = s.replace(/\\sum/g, 'Σ')
    // \pmod{n} / \pmod n → mod n
    s = s.replace(/\\pmod\{([^{}]*)\}/g, 'mod $1')
    s = s.replace(/\\pmod\s+/g, 'mod ')
    // operators & symbols
    s = s.replace(/\\rightarrow|\\longrightarrow/g, '→')
    s = s.replace(/\\leftrightarrow/g, '↔')
    s = s.replace(/\\times/g, '×')
    s = s.replace(/\\cdot/g, '·')
    s = s.replace(/\\pm/g, '±')
    s = s.replace(/\\approx/g, '≈')
    s = s.replace(/\\cap/g, '∩')
    s = s.replace(/\\in\b/g, '∈')
    s = s.replace(/\\leq|\\le\b/g, '≤')
    s = s.replace(/\\geq|\\ge\b/g, '≥')
    s = s.replace(/\\gg/g, '≫')
    s = s.replace(/\\ll/g, '≪')
    s = s.replace(/\\neq|\\ne\b/g, '≠')
    s = s.replace(/\\langle/g, '⟨')
    s = s.replace(/\\rangle/g, '⟩')
    s = s.replace(/\\min\b/g, 'min')
    s = s.replace(/\\max\b/g, 'max')
    s = s.replace(/\\ln\b/g, 'ln')
    s = s.replace(/\\delta/g, 'δ')
    s = s.replace(/\\beta/g, 'β')
    s = s.replace(/\\alpha/g, 'α')
    s = s.replace(/\\sqrt\{([^{}]*)\}/g, '√($1)')
    s = s.replace(/\\sqrt/g, '√')
    // escaped chars
    s = s.replace(/\\\//g, '/')
    s = s.replace(/\\%/g, '%')
    s = s.replace(/\\\$/g, '$')
    s = s.replace(/\\_/g, '_')
    s = s.replace(/\\&/g, '&')
    s = s.replace(/\\\{/g, '{')
    s = s.replace(/\\\}/g, '}')
    // \| → ‖ (vector norm)
    s = s.replace(/\\\|/g, '‖')
    // \, \; \: \! and "\<space>" → single space
    s = s.replace(/\\[,;:!]|\\ /g, ' ')
    // sub/superscripts with braces → plain _x / ^x
    s = s.replace(/_\{([^{}]*)\}/g, '_$1')
    s = s.replace(/\^\{([^{}]*)\}/g, '^$1')
    // NOTE: no aggressive "\\cmd → cmd" fallback here — it would strip the
    // backslash off \frac before a later pass can convert it. Unknown commands
    // (none in the current file set) are caught by the post-seed check script.
    // collapse multi-space
    s = s.replace(/ {2,}/g, ' ')

    if (s === before) break
  }
  return s.trim()
}

function convertAllMath(text) {
  let out = text
  // display math first
  out = out.replace(/\$\$([\s\S]*?)\$\$/g, (_, m) => latexToText(m))
  // inline math (no $ inside)
  out = out.replace(/\$([^$\n]+?)\$/g, (_, m) => latexToText(m))
  return out
}

// ---------------- markdown parsing ----------------

function parseFile(filePath) {
  const md = fs.readFileSync(filePath, 'utf-8')

  const titleLine = md.match(/^#\s+(.+)$/m)?.[1] ?? ''
  const concepts = md.match(/^>\s*\*\*Important Concepts:\*\*\s*(.+)$/m)?.[1]?.trim() ?? ''

  // architecture diagram = first fenced block after the "High-Level Architecture" heading
  let architecture = null
  const archIdx = md.indexOf('High-Level Architecture')
  if (archIdx !== -1) {
    const after = md.slice(archIdx)
    const m = after.match(/```\s*\n([\s\S]*?)```/)
    if (m) architecture = m[1].trim()
  }

  // Q&A chunks
  const qaStart = md.search(/^### Q1:/m)
  if (qaStart === -1) throw new Error('No Q&A section in ' + filePath)
  const qa = md.slice(qaStart)
  const chunks = qa.split(/^### Q\d+:\s*/m).filter((c) => c.trim())

  const questions = chunks.map((chunk) => {
    const lines = chunk.split('\n')
    const title = lines[0].trim()
    let body = lines.slice(1).join('\n')
    // strip the **Answer:** label line
    body = body.replace(/^\s*\*\*Answer:\*\*\s*\n?/, '')
    // strip trailing --- separators
    body = body.replace(/\n-{3,}\s*$/g, '').trimEnd()
    return { title, body: convertAllMath(body.trim()) }
  })

  return { titleLine, concepts, architecture, questions }
}

// ---------------- main ----------------

async function main() {
  const dryRun = process.argv.includes('--dry-run')
  const warnings = []
  let topicsCreated = 0
  let questionsCreated = 0

  // numbering continues the existing "N. Name" convention
  const allTopics = await db.topic.findMany({ select: { name: true, order: true } })
  let maxNum = 0
  let maxOrder = 0
  for (const t of allTopics) {
    const n = Number((t.name.match(/^(\d+)\./) || [])[1])
    if (n > maxNum) maxNum = n
    if ((t.order ?? 0) > maxOrder) maxOrder = t.order
  }

  let nextNum = maxNum + 1
  let nextOrder = maxOrder + 1

  for (const spec of FILES) {
    const filePath = path.join(UPLOAD_DIR, spec.file)
    if (!fs.existsSync(filePath)) {
      warnings.push(`MISSING FILE: ${spec.file}`)
      continue
    }
    const parsed = parseFile(filePath)

    // leftover-LaTeX sanity check
    for (const q of parsed.questions) {
      if (/\\[a-zA-Z]/.test(q.body) || /\$/.test(q.body)) {
        warnings.push(`${spec.file} | ${q.title.slice(0, 40)} → leftover math/backslash/$`)
      }
    }

    const topicName = `${nextNum}. ${spec.name}`
    if (allTopics.some((t) => t.name === topicName)) {
      console.log(`SKIP (exists): ${topicName}`)
      continue
    }
    if (parsed.questions.length !== 10) {
      warnings.push(`${spec.file}: expected 10 questions, got ${parsed.questions.length}`)
    }

    console.log(
      `${dryRun ? '[dry] ' : ''}${topicName} — ${parsed.questions.length} Q · arch:${parsed.architecture ? 'yes' : 'NO'} · "${parsed.concepts.slice(0, 60)}…"`
    )

    if (dryRun) {
      // show a converted sample from Q1
      console.log('  Q1:', parsed.questions[0].title)
      console.log('  body sample:', parsed.questions[0].body.split('\n').slice(0, 6).join('\n').slice(0, 400).replace(/\n/g, ' ⏎ '))
      nextNum++
      nextOrder++
      continue
    }

    const topic = await db.topic.create({
      data: {
        name: topicName,
        description: parsed.concepts,
        color: spec.color,
        icon: spec.icon,
        order: nextOrder,
        category: CATEGORY,
      },
    })
    topicsCreated++
    nextNum++
    nextOrder++

    for (let i = 0; i < parsed.questions.length; i++) {
      const q = parsed.questions[i]
      let answer = q.body
      if (i === 0) {
        const intro = [
          `**Important Concepts:** ${parsed.concepts}`,
          '',
          parsed.architecture ? '### High-Level Architecture\n\n```\n' + parsed.architecture + '\n```' : '',
          '',
        ].join('\n')
        answer = intro + '\n' + answer
      }
      await db.question.create({
        data: {
          topicId: topic.id,
          question: q.title,
          answer,
          difficulty: 'HARD',
          tags: `system-design, ${spec.slug}`,
        },
      })
      questionsCreated++
    }
  }

  console.log(`\nDone. +${topicsCreated} topics, +${questionsCreated} questions.`)
  const totals = await Promise.all([db.topic.count(), db.question.count()])
  console.log(`Totals now: ${totals[0]} topics, ${totals[1]} questions.`)
  if (warnings.length) {
    console.log('\nWARNINGS:')
    warnings.forEach((w) => console.log(' -', w))
  }
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => db.$disconnect())
