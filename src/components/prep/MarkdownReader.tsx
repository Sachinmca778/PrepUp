'use client'

import { Fragment, useMemo, type ReactNode } from 'react'
import {
  Activity,
  Bell,
  CheckCircle2,
  Clock,
  Cpu,
  Database,
  FileText,
  Globe,
  ImagePlus,
  Layers,
  Network,
  Server,
  ShieldCheck,
  Zap,
} from 'lucide-react'
import CodeBlock from './CodeBlock'

export type HighlightColor = 'yellow' | 'green' | 'blue' | 'pink'

export type ReadingHighlight = {
  id: string
  docId: string
  text: string
  color: HighlightColor
  blockKey?: string
  createdAt: number
}

const HL_CLASSES: Record<HighlightColor, string> = {
  yellow: 'bg-amber-200/80 dark:bg-amber-500/35 text-foreground rounded px-0.5',
  green: 'bg-emerald-200/80 dark:bg-emerald-500/35 text-foreground rounded px-0.5',
  blue: 'bg-sky-200/80 dark:bg-sky-500/35 text-foreground rounded px-0.5',
  pink: 'bg-rose-200/80 dark:bg-rose-500/35 text-foreground rounded px-0.5',
}

type OlItem = {
  text: string
  num: string
  subItems?: string[]
}

type Block =
  | { kind: 'heading'; level: number; id: string; text: string }
  | { kind: 'hr' }
  | { kind: 'image'; alt: string; src: string }
  | { kind: 'code'; lang: string; text: string }
  | { kind: 'blockquote'; lines: string[] }
  | { kind: 'table'; header: string[]; rows: string[][] }
  | { kind: 'ul'; items: { text: string; indent: number }[] }
  | { kind: 'ol'; items: OlItem[] }
  | { kind: 'para'; text: string }

type ParsedBlock = Block & { endLine: number }

const CODE_LANGS = new Set([
  'java', 'sql', 'xml', 'yaml', 'yml', 'json', 'properties', 'bash', 'shell',
  'sh', 'kotlin', 'groovy', 'javascript', 'js', 'ts', 'typescript', 'gradle',
  'python', 'http', 'dockerfile', 'docker', 'ini', 'toml', 'mongosh', 'mongo',
])

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[`*_~]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

function splitRow(line: string): string[] {
  const trimmed = line.trim().replace(/^\|/, '').replace(/\|$/, '')
  const cells: string[] = []
  let cur = ''
  for (let i = 0; i < trimmed.length; i++) {
    if (trimmed[i] === '\\' && trimmed[i + 1] === '|') {
      cur += '|'
      i++
    } else if (trimmed[i] === '|') {
      cells.push(cur.trim())
      cur = ''
    } else {
      cur += trimmed[i]
    }
  }
  cells.push(cur.trim())
  return cells
}

function isDividerRow(line: string): boolean {
  const t = line.trim()
  return t.includes('|') && /^\|?[\s:|-]+\|?$/.test(t) && t.includes('-')
}

export function extractHeadings(md: string): { level: number; id: string; text: string }[] {
  const headings: { level: number; id: string; text: string }[] = []
  const lines = md.replace(/\r\n/g, '\n').split('\n')
  let inCode = false
  const seen = new Map<string, number>()

  for (const line of lines) {
    if (line.trim().startsWith('```')) {
      inCode = !inCode
      continue
    }
    if (inCode) continue
    const m = line.match(/^(#{1,3})\s+(.+)$/)
    if (m) {
      const level = m[1].length
      const text = m[2].trim()
      const base = slugify(text) || 'sec'
      const count = seen.get(base) ?? 0
      seen.set(base, count + 1)
      const id = count === 0 ? base : `${base}-${count}`
      headings.push({ level, id, text })
    }
  }
  return headings
}

function parseMarkdown(md: string): ParsedBlock[] {
  const lines = md.replace(/\r\n/g, '\n').split('\n')
  const blocks: ParsedBlock[] = []
  const seenIds = new Map<string, number>()
  let i = 0

  while (i < lines.length) {
    const line = lines[i]
    const trimmed = line.trim()

    if (!trimmed) {
      i++
      continue
    }

    // Fenced code block
    if (trimmed.startsWith('```')) {
      const lang = trimmed.slice(3).trim().toLowerCase()
      const codeLines: string[] = []
      i++
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i])
        i++
      }
      if (i < lines.length) i++ // skip closing ```
      blocks.push({ kind: 'code', lang, text: codeLines.join('\n'), endLine: i - 1 })
      continue
    }

    // Standalone image: ![alt](url)
    const imgMatch = trimmed.match(/^!\[([^\]]*)\]\(([^)\s]+)\)$/)
    if (imgMatch) {
      blocks.push({ kind: 'image', alt: imgMatch[1], src: imgMatch[2], endLine: i })
      i++
      continue
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      blocks.push({ kind: 'hr', endLine: i })
      i++
      continue
    }

    // Heading
    const hm = trimmed.match(/^(#{1,4})\s+(.+)$/)
    if (hm) {
      const level = hm[1].length
      const text = hm[2].trim()
      const base = slugify(text) || 'sec'
      const count = seenIds.get(base) ?? 0
      seenIds.set(base, count + 1)
      const id = count === 0 ? base : `${base}-${count}`
      blocks.push({ kind: 'heading', level, id, text, endLine: i })
      i++
      continue
    }

    // Table
    if (trimmed.includes('|') && i + 1 < lines.length && isDividerRow(lines[i + 1])) {
      const header = splitRow(line)
      i += 2
      const rows: string[][] = []
      while (i < lines.length && lines[i].trim().includes('|') && lines[i].trim() !== '') {
        rows.push(splitRow(lines[i]))
        i++
      }
      blocks.push({ kind: 'table', header, rows, endLine: i - 1 })
      continue
    }

    // Blockquote
    if (trimmed.startsWith('>')) {
      const qLines: string[] = []
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        qLines.push(lines[i].trim().replace(/^>\s?/, ''))
        i++
      }
      blocks.push({ kind: 'blockquote', lines: qLines, endLine: i - 1 })
      continue
    }

    // Unordered list
    if (/^\s*[-*+]\s+/.test(line)) {
      const items: { text: string; indent: number }[] = []
      while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i])) {
        const m = lines[i].match(/^(\s*)[-*+]\s+(.+)$/)
        if (m) items.push({ indent: Math.min(2, Math.floor(m[1].length / 2)), text: m[2] })
        i++
      }
      blocks.push({ kind: 'ul', items, endLine: i - 1 })
      continue
    }

    // Ordered list (with optional indented sub-bullets)
    if (/^\s*\d+\.\s+/.test(line)) {
      const items: OlItem[] = []
      while (i < lines.length) {
        const cur = lines[i]
        const m = cur.match(/^\s*(\d+)\.\s+(.+)$/)
        if (m) {
          const item: OlItem = { num: m[1], text: m[2], subItems: [] }
          i++
          // Collect indented sub-bullets belonging to this ordered item
          while (i < lines.length && /^\s{2,}[-*+]\s+/.test(lines[i])) {
            const sub = lines[i].match(/^\s+[-*+]\s+(.+)$/)
            if (sub) item.subItems!.push(sub[1])
            i++
          }
          items.push(item)
        } else {
          break
        }
      }
      blocks.push({ kind: 'ol', items, endLine: i - 1 })
      continue
    }

    // Paragraph (collect contiguous non-special lines)
    const pLines: string[] = []
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !lines[i].trim().startsWith('```') &&
      !lines[i].trim().startsWith('#') &&
      !lines[i].trim().startsWith('>') &&
      !/^(-{3,}|\*{3,}|_{3,})$/.test(lines[i].trim()) &&
      !/^\s*[-*+]\s+/.test(lines[i]) &&
      !/^\s*\d+\.\s+/.test(lines[i]) &&
      !(lines[i].trim().includes('|') && i + 1 < lines.length && isDividerRow(lines[i + 1]))
    ) {
      pLines.push(lines[i])
      i++
    }
    if (pLines.length > 0) {
      blocks.push({ kind: 'para', text: pLines.join('\n'), endLine: i - 1 })
    } else {
      i++
    }
  }

  return blocks
}

function applySearchHighlight(segment: string, searchQuery: string, keyPrefix: string): ReactNode {
  const q = searchQuery.trim()
  if (!segment || q.length < 2) return segment
  const idx = segment.toLowerCase().indexOf(q.toLowerCase())
  if (idx === -1) return segment
  const before = segment.slice(0, idx)
  const matched = segment.slice(idx, idx + q.length)
  const after = segment.slice(idx + q.length)
  return (
    <>
      {before}
      <mark
        key={`${keyPrefix}-sq`}
        data-search-match="true"
        className="bg-yellow-300/90 dark:bg-yellow-400/40 text-foreground rounded px-0.5 ring-1 ring-amber-500/50"
      >
        {matched}
      </mark>
      {applySearchHighlight(after, q, `${keyPrefix}s`)}
    </>
  )
}

function applyHighlights(
  segment: string,
  highlights: ReadingHighlight[],
  keyPrefix: string,
  searchQuery = ''
): ReactNode {
  if (!segment) return segment
  if (highlights.length === 0) {
    return searchQuery.trim().length >= 2 ? applySearchHighlight(segment, searchQuery, keyPrefix) : segment
  }
  // Find earliest matching highlight in this plain text segment
  let bestIdx = -1
  let bestHl: ReadingHighlight | null = null
  for (const hl of highlights) {
    if (!hl.text || hl.text.length < 2) continue
    const idx = segment.indexOf(hl.text)
    if (idx !== -1 && (bestIdx === -1 || idx < bestIdx)) {
      bestIdx = idx
      bestHl = hl
    }
  }
  if (bestIdx === -1 || !bestHl) {
    return searchQuery.trim().length >= 2 ? applySearchHighlight(segment, searchQuery, keyPrefix) : segment
  }
  const before = segment.slice(0, bestIdx)
  const matched = segment.slice(bestIdx, bestIdx + bestHl.text.length)
  const after = segment.slice(bestIdx + bestHl.text.length)
  return (
    <>
      {searchQuery.trim().length >= 2 ? applySearchHighlight(before, searchQuery, `${keyPrefix}b`) : before}
      <mark key={`${keyPrefix}-${bestHl.id}`} className={HL_CLASSES[bestHl.color] ?? HL_CLASSES.yellow}>
        {searchQuery.trim().length >= 2 ? applySearchHighlight(matched, searchQuery, `${keyPrefix}m`) : matched}
      </mark>
      {applyHighlights(after, highlights, `${keyPrefix}r`, searchQuery)}
    </>
  )
}

function renderInline(text: string, highlights: ReadingHighlight[] = [], searchQuery = ''): ReactNode[] {
  const parts: ReactNode[] = []
  const rx = /(!\[[^\]]*\]\([^)]+\)|`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g
  let last = 0
  let m: RegExpExecArray | null
  let k = 0

  while ((m = rx.exec(text)) !== null) {
    if (m.index > last) {
      parts.push(
        <Fragment key={`t-${k++}`}>
          {applyHighlights(text.slice(last, m.index), highlights, `h-${k}`, searchQuery)}
        </Fragment>
      )
    }
    const tok = m[0]
    if (tok.startsWith('![')) {
      const im = tok.match(/^!\[([^\]]*)\]\(([^)]+)\)$/)
      if (im) {
        parts.push(
          <img
            key={k++}
            src={im[2]}
            alt={im[1]}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={(e) => {
              ;(e.currentTarget as HTMLImageElement).style.display = 'none'
            }}
            className="inline-block rounded-md border max-h-80 w-auto object-contain my-1"
          />
        )
      } else {
        parts.push(tok)
      }
    } else if (tok.startsWith('`')) {
      parts.push(
        <code
          key={k++}
          className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.88em] text-emerald-700 dark:text-emerald-300"
        >
          {applyHighlights(tok.slice(1, -1), highlights, `c-${k}`, searchQuery)}
        </code>
      )
    } else if (tok.startsWith('**')) {
      parts.push(
        <strong key={k++} className="font-semibold text-foreground">
          {applyHighlights(tok.slice(2, -2), highlights, `b-${k}`, searchQuery)}
        </strong>
      )
    } else if (tok.startsWith('*')) {
      parts.push(
        <em key={k++} className="italic">
          {applyHighlights(tok.slice(1, -1), highlights, `e-${k}`, searchQuery)}
        </em>
      )
    } else if (tok.startsWith('[')) {
      const lm = tok.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
      if (lm) {
        parts.push(
          <a
            key={k++}
            href={lm[2]}
            target="_blank"
            rel="noreferrer"
            className="text-sky-600 dark:text-sky-400 underline underline-offset-2"
          >
            {lm[1]}
          </a>
        )
      } else {
        parts.push(tok)
      }
    }
    last = m.index + tok.length
  }
  if (last < text.length) {
    parts.push(
      <Fragment key={`end-${k++}`}>
        {applyHighlights(text.slice(last), highlights, `hend-${k}`, searchQuery)}
      </Fragment>
    )
  }
  return parts
}

const CARD_PALETTE = [
  { icon: Activity, color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-500/12 border-emerald-500/25' },
  { icon: FileText, color: 'text-sky-600 dark:text-sky-400', bg: 'bg-sky-500/12 border-sky-500/25' },
  { icon: Bell, color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-500/12 border-amber-500/25' },
  { icon: Layers, color: 'text-violet-600 dark:text-violet-400', bg: 'bg-violet-500/12 border-violet-500/25' },
  { icon: Zap, color: 'text-orange-600 dark:text-orange-400', bg: 'bg-orange-500/12 border-orange-500/25' },
  { icon: CheckCircle2, color: 'text-teal-600 dark:text-teal-400', bg: 'bg-teal-500/12 border-teal-500/25' },
]

function pickCardVisual(text: string, idx: number) {
  const t = text.toLowerCase()
  if (/\b(metric|cpu|monitor|stat|chart|performance|throughput|latency)\b/.test(t)) {
    return { icon: Activity, color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-500/12 border-emerald-500/25' }
  }
  if (/\b(log|stream|event|record|audit|trace|file)\b/.test(t)) {
    return { icon: FileText, color: 'text-sky-600 dark:text-sky-400', bg: 'bg-sky-500/12 border-sky-500/25' }
  }
  if (/\b(alarm|alert|threshold|notify|warning|error|fail)\b/.test(t)) {
    return { icon: Bell, color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-500/12 border-amber-500/25' }
  }
  if (/\b(database|rds|mysql|mongo|sql|storage|cache|redis)\b/.test(t)) {
    return { icon: Database, color: 'text-cyan-600 dark:text-cyan-400', bg: 'bg-cyan-500/12 border-cyan-500/25' }
  }
  if (/\b(security|ssl|tls|https|cert|iam|auth|jwt|role)\b/.test(t)) {
    return { icon: ShieldCheck, color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-500/12 border-emerald-500/25' }
  }
  if (/\b(network|alb|elb|load|route|dns|vpc|ip|traffic|listener)\b/.test(t)) {
    return { icon: Network, color: 'text-violet-600 dark:text-violet-400', bg: 'bg-violet-500/12 border-violet-500/25' }
  }
  if (/\b(server|ec2|instance|host|node|container|pod)\b/.test(t)) {
    return { icon: Server, color: 'text-indigo-600 dark:text-indigo-400', bg: 'bg-indigo-500/12 border-indigo-500/25' }
  }
  if (/\b(scale|auto|capacity|warm|cooldown|schedule|time|period)\b/.test(t)) {
    return { icon: Clock, color: 'text-orange-600 dark:text-orange-400', bg: 'bg-orange-500/12 border-orange-500/25' }
  }
  if (/\b(api|web|http|client|user|domain|gateway)\b/.test(t)) {
    return { icon: Globe, color: 'text-sky-600 dark:text-sky-400', bg: 'bg-sky-500/12 border-sky-500/25' }
  }
  if (/\b(cpu|compute|memory|heap|thread)\b/.test(t)) {
    return { icon: Cpu, color: 'text-rose-600 dark:text-rose-400', bg: 'bg-rose-500/12 border-rose-500/25' }
  }
  return CARD_PALETTE[idx % CARD_PALETTE.length]
}

function parseStructuredOlItem(item: OlItem): { title: string; desc: string } | null {
  const m = item.text.match(/^\*\*([^*]+)\*\*\s*(?:—|–|-|:)\s*(.+)$/)
  if (m) {
    const title = m[1].trim()
    if (title.endsWith('?')) return null
    return { title, desc: m[2].trim() }
  }
  const mOnly = item.text.match(/^\*\*([^*]+)\*\*$/)
  if (mOnly && item.subItems && item.subItems.length > 0) {
    const title = mOnly[1].trim()
    if (title.endsWith('?')) return null
    return { title, desc: '' }
  }
  return null
}

export default function MarkdownReader({
  content,
  fontSize = 'md',
  highlights = [],
  searchQuery = '',
  onInsertImageAfterLine,
}: {
  content: string
  fontSize?: 'sm' | 'md' | 'lg'
  highlights?: ReadingHighlight[]
  searchQuery?: string
  onInsertImageAfterLine?: (endLine: number) => void
}) {
  const inline = (t: string) => renderInline(t, highlights, searchQuery)
  const blocks = useMemo(() => parseMarkdown(content), [content])
  const sizeClass =
    fontSize === 'sm'
      ? 'text-[13px] leading-relaxed'
      : fontSize === 'lg'
        ? 'text-[16px] leading-loose'
        : 'text-[14.5px] leading-7'

  const renderBlockNode = (b: ParsedBlock, idx: number): ReactNode => {
        if (b.kind === 'hr') {
          return <hr key={idx} className="border-border my-5" />
        }
        if (b.kind === 'image') {
          return (
            <figure key={idx} className="my-4 rounded-xl border bg-muted/20 p-2 sm:p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={b.src}
                alt={b.alt}
                loading="lazy"
                referrerPolicy="no-referrer"
                onError={(e) => {
                  const img = e.currentTarget as HTMLImageElement
                  img.style.display = 'none'
                  const fig = img.closest('figure')
                  if (fig && !fig.querySelector('[data-img-fallback]')) {
                    const note = document.createElement('div')
                    note.setAttribute('data-img-fallback', 'true')
                    note.className = 'py-3 text-center text-[11px] text-muted-foreground'
                    note.textContent = 'External image expired or blocked by host'
                    fig.prepend(note)
                  }
                }}
                className="mx-auto max-h-[440px] w-auto rounded-lg object-contain"
              />
              {b.alt && (
                <figcaption className="mt-2 text-center text-[11px] text-muted-foreground">
                  {b.alt}
                </figcaption>
              )}
            </figure>
          )
        }
        if (b.kind === 'heading') {
          if (b.level === 1) {
            return (
              <h1
                key={idx}
                id={b.id}
                className="text-xl sm:text-2xl font-bold tracking-tight text-foreground pt-2 pb-1.5 border-b border-border scroll-mt-24"
              >
                {inline(b.text)}
              </h1>
            )
          }
          if (b.level === 2) {
            return (
              <h2
                key={idx}
                id={b.id}
                className="text-lg sm:text-xl font-bold text-foreground pt-4 pb-1 border-b border-border/60 scroll-mt-24 flex items-center gap-2"
              >
                <span className="inline-block h-4 w-1 rounded-full bg-emerald-500 shrink-0" />
                <span>{inline(b.text)}</span>
              </h2>
            )
          }
          return (
            <h3
              key={idx}
              id={b.id}
              className="text-base font-semibold text-emerald-700 dark:text-emerald-400 pt-2 scroll-mt-24"
            >
              {renderInline(b.text, highlights)}
            </h3>
          )
        }
        if (b.kind === 'code') {
          const bk = `code-${idx}`
          const blockHls = highlights.filter((h) => !h.blockKey || h.blockKey === bk)
          if (CODE_LANGS.has(b.lang)) {
            return (
              <CodeBlock
                key={idx}
                code={b.text}
                language={b.lang}
                highlights={blockHls}
                blockKey={bk}
                searchQuery={searchQuery}
              />
            )
          }
          return (
            <pre
              key={idx}
              data-hl-block={bk}
              className="rounded-lg border bg-muted/50 p-3.5 font-mono text-xs sm:text-[13px] overflow-x-auto leading-relaxed whitespace-pre"
            >
              {applyHighlights(b.text, blockHls, `pre-${idx}`, searchQuery)}
            </pre>
          )
        }
        if (b.kind === 'blockquote') {
          const joined = b.lines.join(' ').toUpperCase()
          const isWarn = joined.includes('WARNING') || joined.includes('TRAP') || joined.includes('PITFALL')
          const isNote = joined.includes('NOTE') || joined.includes('IMPORTANT')
          return (
            <blockquote
              key={idx}
              className={`rounded-r-lg border-l-4 px-4 py-2.5 text-sm space-y-1 ${
                isWarn
                  ? 'border-rose-500 bg-rose-50/60 dark:bg-rose-950/25'
                  : isNote
                    ? 'border-sky-500 bg-sky-50/60 dark:bg-sky-950/25'
                    : 'border-amber-500 bg-amber-50/50 dark:bg-amber-950/20'
              }`}
            >
              {b.lines.map((l, li) => (
                <p key={li}>{inline(l)}</p>
              ))}
            </blockquote>
          )
        }
        if (b.kind === 'table') {
          return (
            <div key={idx} className="overflow-x-auto rounded-lg border shadow-xs">
              <table className="w-full text-left text-xs sm:text-sm border-collapse">
                <thead className="bg-muted/70">
                  <tr>
                    {b.header.map((h, hi) => (
                      <th key={hi} className="border-b px-3 py-2 font-semibold text-foreground">
                        {inline(h)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {b.rows.map((r, ri) => (
                    <tr key={ri} className="border-b last:border-b-0 even:bg-muted/20">
                      {r.map((c, ci) => (
                        <td key={ci} className="px-3 py-2 align-top">
                          {inline(c)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        }
        if (b.kind === 'ul') {
          return (
            <ul key={idx} className="space-y-1.5 pl-5 list-disc">
              {b.items.map((it, ii) => (
                <li key={ii} style={{ marginLeft: `${it.indent * 16}px` }}>
                  {inline(it.text)}
                </li>
              ))}
            </ul>
          )
        }
        if (b.kind === 'ol') {
          const parsedCards = b.items.map(parseStructuredOlItem)
          const structuredCount = parsedCards.filter(Boolean).length
          const isCardList =
            b.items.length >= 2 &&
            b.items.length <= 8 &&
            structuredCount >= 2 &&
            structuredCount === b.items.length

          if (isCardList) {
            return (
              <div
                key={idx}
                className="my-4 rounded-xl border border-border/80 bg-card/60 dark:bg-zinc-900/75 divide-y divide-border/60 overflow-hidden shadow-xs"
              >
                {b.items.map((it, ii) => {
                  const card = parsedCards[ii]!
                  const vis = pickCardVisual(`${card.title} ${card.desc}`, ii)
                  const Icon = vis.icon
                  return (
                    <div
                      key={ii}
                      className="flex items-start gap-3.5 px-4 py-3.5 sm:px-5 sm:py-4 transition-colors hover:bg-muted/30"
                    >
                      <div
                        className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border ${vis.bg}`}
                      >
                        <Icon className={`h-4 w-4 ${vis.color}`} />
                      </div>
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="font-semibold text-[15px] text-foreground leading-snug">
                          {it.num}. {inline(card.title)}
                        </div>
                        {card.desc && (
                          <div className="text-sm text-muted-foreground leading-relaxed">
                            {inline(card.desc)}
                          </div>
                        )}
                        {it.subItems && it.subItems.length > 0 && (
                          <div className="space-y-0.5 pt-0.5">
                            {it.subItems.map((sub, si) => (
                              <div key={si} className="text-sm text-foreground/90 leading-relaxed">
                                {inline(sub)}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            )
          }

          return (
            <ol key={idx} className="space-y-1.5 pl-5 list-decimal">
              {b.items.map((it, ii) => (
                <li key={ii}>
                  <div>{inline(it.text)}</div>
                  {it.subItems && it.subItems.length > 0 && (
                    <ul className="mt-1 space-y-1 pl-5 list-disc">
                      {it.subItems.map((sub, si) => (
                        <li key={si}>{inline(sub)}</li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ol>
          )
        }
        return (
          <p key={idx} className="whitespace-pre-line">
            {b.text.split('\n').map((line, li) => (
              <Fragment key={li}>
                {li > 0 && <br />}
                {inline(line)}
              </Fragment>
            ))}
          </p>
        )
  }

  return (
    <div className={`space-y-4 text-foreground/90 ${sizeClass}`}>
      {blocks.map((b, idx) => {
        const node = renderBlockNode(b, idx)
        if (!onInsertImageAfterLine || b.kind === 'hr') return node
        return (
          <div key={idx} className="group relative">
            {node}
            <button
              type="button"
              onClick={() => onInsertImageAfterLine(b.endLine)}
              title="Add image below this block"
              className="opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity absolute right-1 top-1 z-10 inline-flex items-center gap-1 rounded-md border bg-background/90 backdrop-blur px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground hover:text-foreground shadow-xs"
            >
              <ImagePlus className="h-3 w-3 text-emerald-500" />
              + Image
            </button>
          </div>
        )
      })}
    </div>
  )
}
