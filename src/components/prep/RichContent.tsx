'use client'

import { Fragment, type ReactNode } from 'react'

/**
 * Lightweight rich-text renderer for answers & explanations.
 *
 * Supported syntax (authored in the seed content files):
 *   ### Heading          -> section heading with amber bar
 *   - item               -> bullet list
 *   1. item              -> numbered steps
 *   > TIP: text          -> callout box (TIP / WARNING / NOTE / INTERVIEW)
 *   | a | b | + |---|    -> table
 *   ~~~ ... ~~~          -> monospace block (dry runs, traces, ascii)
 *   **bold**             -> strong emphasis
 *   ==highlight==        -> marker highlight (yellow)
 *   ~code~               -> inline code chip
 */

type Block =
  | { kind: 'heading'; text: string }
  | { kind: 'para'; text: string }
  | { kind: 'bullets'; items: string[] }
  | { kind: 'steps'; items: string[] }
  | { kind: 'callout'; tone: string; text: string }
  | { kind: 'table'; header: string[]; rows: string[][] }
  | { kind: 'mono'; text: string }

const CALLOUTS: Record<string, { label: string; box: string; title: string }> = {
  TIP: {
    label: 'TIP',
    box: 'border-emerald-500 bg-emerald-500/10',
    title: 'text-emerald-700 dark:text-emerald-300',
  },
  WARNING: {
    label: 'WARNING',
    box: 'border-rose-500 bg-rose-500/10',
    title: 'text-rose-700 dark:text-rose-300',
  },
  NOTE: {
    label: 'NOTE',
    box: 'border-sky-500 bg-sky-500/10',
    title: 'text-sky-700 dark:text-sky-300',
  },
  INTERVIEW: {
    label: 'INTERVIEW',
    box: 'border-violet-500 bg-violet-500/10',
    title: 'text-violet-700 dark:text-violet-300',
  },
  DEFAULT: {
    label: 'GOOD TO KNOW',
    box: 'border-amber-500 bg-amber-500/10',
    title: 'text-amber-700 dark:text-amber-300',
  },
}

function isSeparatorRow(cells: string[]): boolean {
  return cells.length > 0 && cells.every((c) => /^:?-{2,}:?$/.test(c.trim()))
}

function parseBlocks(src: string): Block[] {
  const blocks: Block[] = []
  const lines = src.replace(/\r\n/g, '\n').split('\n')
  let para: string[] = []
  let bullets: string[] = []
  let steps: string[] = []
  let table: string[][] = []
  let mono: string[] | null = null

  const flushPara = () => {
    if (para.length) {
      blocks.push({ kind: 'para', text: para.join(' ') })
      para = []
    }
  }
  const flushList = () => {
    if (bullets.length) {
      blocks.push({ kind: 'bullets', items: bullets })
      bullets = []
    }
    if (steps.length) {
      blocks.push({ kind: 'steps', items: steps })
      steps = []
    }
  }
  const flushTable = () => {
    if (table.length) {
      const rows = table.filter((r) => !isSeparatorRow(r))
      blocks.push({ kind: 'table', header: rows[0] ?? [], rows: rows.slice(1) })
      table = []
    }
  }
  const flushAll = () => {
    flushPara()
    flushList()
    flushTable()
  }

  for (const raw of lines) {
    const t = raw.trim()

    if (t.startsWith('~~~')) {
      flushAll()
      if (mono === null) {
        mono = []
      } else {
        blocks.push({ kind: 'mono', text: mono.join('\n') })
        mono = null
      }
      continue
    }
    if (mono !== null) {
      mono.push(raw)
      continue
    }

    if (!t) {
      flushAll()
      continue
    }

    // table row
    if (t.startsWith('|') && t.endsWith('|') && t.length > 2) {
      flushPara()
      flushList()
      table.push(
        t
          .slice(1, -1)
          .split('|')
          .map((c) => c.trim())
      )
      continue
    }
    if (table.length) flushTable()

    const h = t.match(/^#{1,4}\s+(.*)$/)
    if (h) {
      flushAll()
      blocks.push({ kind: 'heading', text: h[1] })
      continue
    }

    const b = t.match(/^[-*•]\s+(.*)$/)
    if (b) {
      flushPara()
      bullets.push(b[1])
      continue
    }

    const s = t.match(/^(\d{1,2})[.)]\s+(.*)$/)
    if (s) {
      flushPara()
      steps.push(s[2])
      continue
    }

    const c = t.match(/^>\s*(.*)$/)
    if (c) {
      flushAll()
      const text = c[1]
      const m = text.match(/^(TIP|WARNING|NOTE|INTERVIEW)\s*:\s*(.*)$/i)
      if (m) blocks.push({ kind: 'callout', tone: m[1].toUpperCase(), text: m[2] })
      else blocks.push({ kind: 'callout', tone: 'DEFAULT', text })
      continue
    }

    flushList()
    para.push(t)
  }

  if (mono !== null && mono.length) blocks.push({ kind: 'mono', text: mono.join('\n') })
  flushAll()
  return blocks
}

/**
 * Inline markers, scanned left-to-right (order matters):
 *   **bold**      — no '*' inside
 *   ==highlight== — content starts/ends with a non-space, non-'=' char; single '=' allowed
 *                   inside (e.g. "==401 = who are you?=="), but '==' never matches, so a
 *                   Java comparison like "a == b" can never be mistaken for a highlight
 *   ~code~        — inline code chip, no '~' inside
 */
const INLINE_RE =
  /(\*\*[^*\n]+\*\*|==[^\s=](?:[^=\n]|=(?!=))*(?<![\s=])==|~[^\s~](?:[^~\n]*[^\s~])?~)/g

function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const parts = text.split(INLINE_RE).filter((p) => p !== '')
  return parts.map((p, idx) => {
    const key = `${keyPrefix}-${idx}`
    if (p.length > 4 && p.startsWith('**') && p.endsWith('**')) {
      return (
        <strong key={key} className="font-bold text-foreground">
          {p.slice(2, -2)}
        </strong>
      )
    }
    if (p.length > 4 && p.startsWith('==') && p.endsWith('==')) {
      return (
        <mark
          key={key}
          className="rounded-sm bg-yellow-200/90 px-1 font-semibold text-amber-950 dark:bg-yellow-400/25 dark:text-yellow-100"
        >
          {p.slice(2, -2)}
        </mark>
      )
    }
    if (p.length > 2 && p.startsWith('~') && p.endsWith('~')) {
      return (
        <code
          key={key}
          className="rounded bg-black/[0.06] px-1.5 py-0.5 font-mono text-[0.82em] font-medium dark:bg-white/10"
        >
          {p.slice(1, -1)}
        </code>
      )
    }
    return <Fragment key={key}>{p}</Fragment>
  })
}

export default function RichContent({
  content,
  compact = false,
  className = '',
}: {
  content?: string | null
  compact?: boolean
  className?: string
}) {
  if (!content) return null
  const blocks = parseBlocks(content)
  const gap = compact ? 'space-y-2' : 'space-y-2.5'
  const textCls = compact ? 'text-xs sm:text-[13px]' : 'text-sm'

  return (
    <div className={`leading-relaxed ${gap} ${textCls} ${className}`}>
      {blocks.map((b, i) => {
        switch (b.kind) {
          case 'heading':
            return (
              <div key={i} className="flex items-center gap-2 pt-1.5 first:pt-0">
                <span className="h-3.5 w-1 shrink-0 rounded-full bg-amber-500" />
                <h5 className="text-[11px] font-bold uppercase tracking-[0.08em] text-amber-700 dark:text-amber-400">
                  {b.text}
                </h5>
              </div>
            )
          case 'para':
            return <p key={i}>{renderInline(b.text, `p${i}`)}</p>
          case 'bullets':
            return (
              <ul key={i} className="space-y-1.5">
                {b.items.map((it, j) => (
                  <li key={j} className="flex gap-2.5">
                    <span className="mt-[0.55em] h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                    <span className="min-w-0">{renderInline(it, `b${i}-${j}`)}</span>
                  </li>
                ))}
              </ul>
            )
          case 'steps':
            return (
              <ol key={i} className="space-y-1.5">
                {b.items.map((it, j) => (
                  <li key={j} className="flex gap-2.5">
                    <span className="mt-[0.15em] flex h-[1.4em] w-[1.4em] shrink-0 items-center justify-center rounded-md bg-amber-500/15 text-[10px] font-bold text-amber-700 dark:text-amber-400">
                      {j + 1}
                    </span>
                    <span className="min-w-0">{renderInline(it, `s${i}-${j}`)}</span>
                  </li>
                ))}
              </ol>
            )
          case 'callout': {
            const cfg = CALLOUTS[b.tone] ?? CALLOUTS.DEFAULT
            return (
              <div key={i} className={`rounded-lg border-l-[3px] px-3 py-2 ${cfg.box}`}>
                <span className={`mb-0.5 block text-[10px] font-bold uppercase tracking-wider ${cfg.title}`}>
                  {cfg.label}
                </span>
                <div>{renderInline(b.text, `c${i}`)}</div>
              </div>
            )
          }
          case 'table':
            return (
              <div key={i} className="overflow-x-auto rounded-lg border border-border">
                <table className="w-full border-collapse text-left text-[11.5px]">
                  <thead>
                    <tr className="bg-black/[0.04] dark:bg-white/[0.06]">
                      {b.header.map((_, j) => (
                        <th key={j} className="whitespace-nowrap px-2.5 py-1.5 font-bold">
                          {renderInline(b.header[j] ?? '', `th${i}-${j}`)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {b.rows.map((r, j) => (
                      <tr key={j} className="border-t border-border/70">
                        {b.header.map((_, k) => (
                          <td key={k} className="px-2.5 py-1.5 align-top">
                            {renderInline(r[k] ?? '', `td${i}-${j}-${k}`)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          case 'mono':
            return (
              <pre
                key={i}
                className="overflow-x-auto whitespace-pre rounded-lg border border-amber-500/25 bg-black/[0.04] px-3 py-2.5 font-mono text-[11px] leading-[1.5] dark:border-amber-500/20 dark:bg-black/30"
              >
                {b.text}
              </pre>
            )
          default:
            return null
        }
      })}
    </div>
  )
}
