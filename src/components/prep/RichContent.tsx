'use client'

import { Fragment, type ReactNode } from 'react'
import { useHL, HL_COLORS, type HighlightItem } from './highlights'
import CodeBlock from './CodeBlock'

/**
 * Lightweight rich-text renderer for answers & explanations.
 *
 * Supported syntax (authored in the seed content files):
 *   ### Heading          -> section heading with amber bar
 *   - item               -> bullet list
 *   1. item              -> numbered steps
 *   > TIP: text          -> callout box (TIP / WARNING / NOTE / INTERVIEW)
 *   | a | b | + |---|    -> table (\| escapes inside cells are supported)
 *   ~~~ ... ~~~          -> monospace block (dry runs, traces, ascii)
 *   ```lang ... ```      -> fenced code block; known languages render with the
 *                           syntax-highlighted CodeBlock, others as plain mono
 *   **bold**             -> strong emphasis
 *   ==highlight==        -> marker highlight (yellow)
 *   ~code~  `code`       -> inline code chip
 *   *italic*             -> italic emphasis (single asterisks)
 *
 * User highlights (from the Highlightable wrapper context) are matched
 * against the rendered text of each block and wrapped in colored <mark>
 * elements — pure React rendering, no DOM surgery.
 */

type Block =
  | { kind: 'heading'; text: string }
  | { kind: 'para'; text: string }
  | { kind: 'bullets'; items: string[] }
  | { kind: 'steps'; items: string[] }
  | { kind: 'callout'; tone: string; text: string }
  | { kind: 'table'; header: string[]; rows: string[][] }
  | { kind: 'mono'; text: string }
  | { kind: 'code'; lang: string; text: string }

/** Languages that render through the syntax-highlighted CodeBlock. */
const CODE_LANGS = new Set([
  'java', 'sql', 'xml', 'yaml', 'yml', 'json', 'properties', 'bash', 'shell',
  'sh', 'kotlin', 'groovy', 'javascript', 'js', 'gradle', 'python', 'http',
])

/** Split a table row on UNESCAPED pipes only, then unescape \| in each cell. */
function splitTableRow(row: string): string[] {
  return row
    .slice(1, -1)
    .split(/(?<!\\)\|/)
    .map((c) => c.trim().replace(/\\\|/g, '|'))
}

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
  let fence: { lang: string; lines: string[] } | null = null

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

    // ``` fenced code blocks (optional language tag after the opening fence)
    if (t.startsWith('```')) {
      const open = t.match(/^```\s*([A-Za-z0-9_+-]*)\s*$/)
      if (open && fence === null) {
        flushAll()
        fence = { lang: open[1] ?? '', lines: [] }
        continue
      }
      if (t === '```' && fence !== null) {
        const text = fence.lines.join('\n')
        if (text.trim()) blocks.push({ kind: 'code', lang: fence.lang, text })
        fence = null
        continue
      }
      // ```...``` on one line or stray marker — treat as text
    }
    if (fence !== null) {
      fence.lines.push(raw)
      continue
    }

    // standalone horizontal rule — separator only, render nothing
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(t)) {
      flushAll()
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
      table.push(splitTableRow(t))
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
  if (fence !== null && fence.lines.length) {
    blocks.push({ kind: 'code', lang: fence.lang, text: fence.lines.join('\n') })
  }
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
 *   `code`        — inline code chip (standard markdown backticks), no '`' inside
 *   *italic*      — italic emphasis, single asterisks (no space right after the opener)
 */
const INLINE_RE =
  /(\*\*[^*\n]+\*\*|==[^\s=](?:[^=\n]|=(?!=))*(?<![\s=])==|~[^\s~](?:[^~\n]*[^\s~])?~|`[^`\n]+`|\*[^*\s][^*\n]*?\*)/g

type SegCls = 'plain' | 'bold' | 'em' | 'code' | 'italic'
type Seg = { text: string; cls: SegCls; userHl?: HighlightItem }

function parseInlineSegs(text: string): Seg[] {
  const parts = text.split(INLINE_RE).filter((p) => p !== '')
  const segs: Seg[] = []
  for (const p of parts) {
    if (p.length > 4 && p.startsWith('**') && p.endsWith('**')) {
      segs.push({ text: p.slice(2, -2), cls: 'bold' })
    } else if (p.length > 4 && p.startsWith('==') && p.endsWith('==')) {
      segs.push({ text: p.slice(2, -2), cls: 'em' })
    } else if (p.length > 2 && p.startsWith('~') && p.endsWith('~')) {
      segs.push({ text: p.slice(1, -1), cls: 'code' })
    } else if (p.length > 2 && p.startsWith('`') && p.endsWith('`')) {
      segs.push({ text: p.slice(1, -1), cls: 'code' })
    } else if (p.length > 2 && p.startsWith('*') && p.endsWith('*')) {
      segs.push({ text: p.slice(1, -1), cls: 'italic' })
    } else {
      segs.push({ text: p, cls: 'plain' })
    }
  }
  return segs
}

/**
 * Match user highlights against the *rendered* text of one block item
 * (markers stripped, segments joined). Whitespace runs are normalized so a
 * selection made across a bold/code boundary still matches. Overlapping
 * highlights are resolved longest-first; only the first occurrence per
 * highlight is marked.
 */
function applyUserHl(segs: Seg[], hls: HighlightItem[]): Seg[] {
  if (!hls.length || !segs.length) return segs
  const full = segs.map((s) => s.text).join('')
  if (!full) return segs

  // normalized string + index map (collapse whitespace runs to single space)
  const mapIdx: number[] = []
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

  const ranges: { start: number; end: number; hl: HighlightItem }[] = []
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

  const out: Seg[] = []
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
    // ALWAYS advance — a `continue` here used to skip this update, which
    // desynced the position bookkeeping for every following segment and
    // duplicated/lost text around highlights (e.g. a code chip rendered
    // twice, "SQL right now" disappearing).
    pos = sEnd
  }
  return out
}

function UserMark({
  hl,
  onClick,
  children,
}: {
  hl: HighlightItem
  onClick?: (e: React.MouseEvent, hl: HighlightItem) => void
  children: ReactNode
}) {
  return (
    <mark
      data-hl={hl.id}
      className={`cursor-pointer transition-colors ${HL_COLORS[hl.color]?.mark ?? HL_COLORS.yellow.mark}`}
      onClick={(e) => onClick?.(e, hl)}
      title="Click to change color or remove"
    >
      {children}
    </mark>
  )
}

function renderSegs(
  segs: Seg[],
  keyPrefix: string,
  onMarkClick?: (e: React.MouseEvent, hl: HighlightItem) => void
): ReactNode[] {
  return segs.map((s, i) => {
    const key = `${keyPrefix}-${i}`
    if (s.cls === 'code') {
      return (
        <code
          key={key}
          className="rounded bg-black/[0.06] px-1.5 py-0.5 font-mono text-[0.82em] font-medium dark:bg-white/10"
        >
          {s.userHl ? (
            <UserMark hl={s.userHl} onClick={onMarkClick}>
              {s.text}
            </UserMark>
          ) : (
            s.text
          )}
        </code>
      )
    }
    let inner: ReactNode = s.text
    if (s.userHl) {
      inner = (
        <UserMark hl={s.userHl} onClick={onMarkClick}>
          {s.text}
        </UserMark>
      )
    }
    if (s.cls === 'bold') {
      return (
        <strong key={key} className="font-bold text-foreground">
          {inner}
        </strong>
      )
    }
    if (s.cls === 'italic') {
      return (
        <em key={key} className="italic">
          {inner}
        </em>
      )
    }
    if (s.cls === 'em') {
      return (
        <mark
          key={key}
          className="rounded-sm bg-yellow-200/90 px-1 font-semibold text-amber-950 dark:bg-yellow-400/25 dark:text-yellow-100"
        >
          {inner}
        </mark>
      )
    }
    return <Fragment key={key}>{inner}</Fragment>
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
  const hlCtx = useHL()
  if (!content) return null
  const hls = hlCtx?.items ?? []
  const onMarkClick = hlCtx?.onMarkClick

  const renderInline = (text: string, keyPrefix: string) =>
    renderSegs(applyUserHl(parseInlineSegs(text), hls), keyPrefix, onMarkClick)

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
          case 'code': {
            const lang = b.lang.toLowerCase()
            if (CODE_LANGS.has(lang)) {
              return <CodeBlock key={i} code={b.text} language={lang === 'yml' ? 'yaml' : lang} />
            }
            return (
              <pre
                key={i}
                className="overflow-x-auto whitespace-pre rounded-lg border border-amber-500/25 bg-black/[0.04] px-3 py-2.5 font-mono text-[11px] leading-[1.5] dark:border-amber-500/20 dark:bg-black/30"
              >
                {b.text}
              </pre>
            )
          }
          default:
            return null
        }
      })}
    </div>
  )
}
