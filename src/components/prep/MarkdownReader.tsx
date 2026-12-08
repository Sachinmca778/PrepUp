'use client'

import { Fragment, useMemo, type ReactNode } from 'react'
import CodeBlock from './CodeBlock'

type Block =
  | { kind: 'heading'; level: number; id: string; text: string }
  | { kind: 'hr' }
  | { kind: 'code'; lang: string; text: string }
  | { kind: 'blockquote'; lines: string[] }
  | { kind: 'table'; header: string[]; rows: string[][] }
  | { kind: 'ul'; items: { text: string; indent: number }[] }
  | { kind: 'ol'; items: { text: string; num: string }[] }
  | { kind: 'para'; text: string }

const CODE_LANGS = new Set([
  'java', 'sql', 'xml', 'yaml', 'yml', 'json', 'properties', 'bash', 'shell',
  'sh', 'kotlin', 'groovy', 'javascript', 'js', 'ts', 'typescript', 'gradle',
  'python', 'http', 'dockerfile', 'docker', 'ini', 'toml',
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

function parseMarkdown(md: string): Block[] {
  const lines = md.replace(/\r\n/g, '\n').split('\n')
  const blocks: Block[] = []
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
      blocks.push({ kind: 'code', lang, text: codeLines.join('\n') })
      continue
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      blocks.push({ kind: 'hr' })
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
      blocks.push({ kind: 'heading', level, id, text })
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
      blocks.push({ kind: 'table', header, rows })
      continue
    }

    // Blockquote
    if (trimmed.startsWith('>')) {
      const qLines: string[] = []
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        qLines.push(lines[i].trim().replace(/^>\s?/, ''))
        i++
      }
      blocks.push({ kind: 'blockquote', lines: qLines })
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
      blocks.push({ kind: 'ul', items })
      continue
    }

    // Ordered list
    if (/^\s*\d+\.\s+/.test(line)) {
      const items: { text: string; num: string }[] = []
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        const m = lines[i].match(/^\s*(\d+)\.\s+(.+)$/)
        if (m) items.push({ num: m[1], text: m[2] })
        i++
      }
      blocks.push({ kind: 'ol', items })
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
      blocks.push({ kind: 'para', text: pLines.join('\n') })
    } else {
      i++
    }
  }

  return blocks
}

function renderInline(text: string): ReactNode[] {
  const parts: ReactNode[] = []
  const rx = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g
  let last = 0
  let m: RegExpExecArray | null
  let k = 0

  while ((m = rx.exec(text)) !== null) {
    if (m.index > last) parts.push(text.slice(last, m.index))
    const tok = m[0]
    if (tok.startsWith('`')) {
      parts.push(
        <code
          key={k++}
          className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.88em] text-emerald-700 dark:text-emerald-300"
        >
          {tok.slice(1, -1)}
        </code>
      )
    } else if (tok.startsWith('**')) {
      parts.push(
        <strong key={k++} className="font-semibold text-foreground">
          {tok.slice(2, -2)}
        </strong>
      )
    } else if (tok.startsWith('*')) {
      parts.push(
        <em key={k++} className="italic">
          {tok.slice(1, -1)}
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
  if (last < text.length) parts.push(text.slice(last))
  return parts
}

export default function MarkdownReader({
  content,
  fontSize = 'md',
}: {
  content: string
  fontSize?: 'sm' | 'md' | 'lg'
}) {
  const blocks = useMemo(() => parseMarkdown(content), [content])
  const sizeClass =
    fontSize === 'sm'
      ? 'text-[13px] leading-relaxed'
      : fontSize === 'lg'
        ? 'text-[16px] leading-loose'
        : 'text-[14.5px] leading-7'

  return (
    <div className={`space-y-4 text-foreground/90 ${sizeClass}`}>
      {blocks.map((b, idx) => {
        if (b.kind === 'hr') {
          return <hr key={idx} className="border-border my-5" />
        }
        if (b.kind === 'heading') {
          if (b.level === 1) {
            return (
              <h1
                key={idx}
                id={b.id}
                className="text-xl sm:text-2xl font-bold tracking-tight text-foreground pt-2 pb-1 border-b border-border scroll-mt-24"
              >
                {renderInline(b.text)}
              </h1>
            )
          }
          if (b.level === 2) {
            return (
              <h2
                key={idx}
                id={b.id}
                className="text-lg sm:text-xl font-bold text-foreground pt-4 pb-1 border-b border-border/60 scroll-mt-24"
              >
                {renderInline(b.text)}
              </h2>
            )
          }
          return (
            <h3
              key={idx}
              id={b.id}
              className="text-base font-semibold text-emerald-700 dark:text-emerald-400 pt-2 scroll-mt-24"
            >
              {renderInline(b.text)}
            </h3>
          )
        }
        if (b.kind === 'code') {
          if (CODE_LANGS.has(b.lang)) {
            return <CodeBlock key={idx} code={b.text} language={b.lang} />
          }
          return (
            <pre
              key={idx}
              className="rounded-lg border bg-muted/50 p-3.5 font-mono text-xs sm:text-[13px] overflow-x-auto leading-relaxed whitespace-pre"
            >
              {b.text}
            </pre>
          )
        }
        if (b.kind === 'blockquote') {
          return (
            <blockquote
              key={idx}
              className="rounded-r-lg border-l-4 border-amber-500 bg-amber-50/50 dark:bg-amber-950/20 px-4 py-2.5 text-sm space-y-1"
            >
              {b.lines.map((l, li) => (
                <p key={li}>{renderInline(l)}</p>
              ))}
            </blockquote>
          )
        }
        if (b.kind === 'table') {
          return (
            <div key={idx} className="overflow-x-auto rounded-lg border">
              <table className="w-full text-left text-xs sm:text-sm border-collapse">
                <thead className="bg-muted/60">
                  <tr>
                    {b.header.map((h, hi) => (
                      <th key={hi} className="border-b px-3 py-2 font-semibold text-foreground">
                        {renderInline(h)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {b.rows.map((r, ri) => (
                    <tr key={ri} className="border-b last:border-b-0 even:bg-muted/20">
                      {r.map((c, ci) => (
                        <td key={ci} className="px-3 py-2 align-top">
                          {renderInline(c)}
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
                  {renderInline(it.text)}
                </li>
              ))}
            </ul>
          )
        }
        if (b.kind === 'ol') {
          return (
            <ol key={idx} className="space-y-1.5 pl-5 list-decimal">
              {b.items.map((it, ii) => (
                <li key={ii}>{renderInline(it.text)}</li>
              ))}
            </ol>
          )
        }
        return (
          <p key={idx} className="whitespace-pre-line">
            {b.text.split('\n').map((line, li) => (
              <Fragment key={li}>
                {li > 0 && <br />}
                {renderInline(line)}
              </Fragment>
            ))}
          </p>
        )
      })}
    </div>
  )
}
