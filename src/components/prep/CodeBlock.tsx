'use client'

import { Prism as SyntaxHighlighter, createElement } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism'
import { Check, Copy, Highlighter } from 'lucide-react'
import { Fragment, useMemo, useState, type ReactNode } from 'react'

type CodeHighlight = {
  id: string
  text: string
  color: 'yellow' | 'green' | 'blue' | 'pink'
  blockKey?: string
}

const MARK_STYLES: Record<CodeHighlight['color'], string> = {
  yellow: 'rounded-[2px] bg-amber-300/45 text-amber-50 ring-1 ring-amber-400/60 px-0.5',
  green: 'rounded-[2px] bg-emerald-400/40 text-emerald-50 ring-1 ring-emerald-400/60 px-0.5',
  blue: 'rounded-[2px] bg-sky-400/40 text-sky-50 ring-1 ring-sky-400/60 px-0.5',
  pink: 'rounded-[2px] bg-rose-400/40 text-rose-50 ring-1 ring-rose-400/60 px-0.5',
}

type AstNode = {
  type: string
  value?: string
  tagName?: string
  properties?: Record<string, unknown>
  children?: AstNode[]
}

function getAstText(node: AstNode): string {
  if (node.type === 'text') return node.value ?? ''
  if (!node.children) return ''
  return node.children.map(getAstText).join('')
}

type SpanRange = { start: number; end: number; color: CodeHighlight['color']; isSearch?: boolean }

function findLineRanges(lineText: string, scoped: CodeHighlight[], searchQuery = ''): SpanRange[] {
  const ranges: SpanRange[] = []
  for (const hl of scoped) {
    const parts = hl.text
      .split('\n')
      .map((s) => s.trim())
      .filter((s) => s.length >= 2)
    for (const part of parts) {
      let from = 0
      while (from < lineText.length) {
        const idx = lineText.indexOf(part, from)
        if (idx === -1) break
        ranges.push({ start: idx, end: idx + part.length, color: hl.color })
        from = idx + part.length
      }
    }
  }
  const q = searchQuery.trim()
  if (q.length >= 2) {
    const lowerLine = lineText.toLowerCase()
    const lowerQ = q.toLowerCase()
    let from = 0
    while (from < lowerLine.length) {
      const idx = lowerLine.indexOf(lowerQ, from)
      if (idx === -1) break
      ranges.push({ start: idx, end: idx + q.length, color: 'yellow', isSearch: true })
      from = idx + q.length
    }
  }
  ranges.sort((a, b) => a.start - b.start)
  return ranges
}

function renderTextWithRanges(
  text: string,
  baseOffset: number,
  ranges: SpanRange[],
  keyPrefix: string
): ReactNode {
  const endOffset = baseOffset + text.length
  const overlapping = ranges.filter((r) => r.end > baseOffset && r.start < endOffset)
  if (overlapping.length === 0) return text

  const out: ReactNode[] = []
  let cursor = baseOffset
  let k = 0
  for (const r of overlapping) {
    const s = Math.max(cursor, r.start)
    const e = Math.min(endOffset, r.end)
    if (s >= e) continue
    if (s > cursor) out.push(text.slice(cursor - baseOffset, s - baseOffset))
    out.push(
      <mark
        key={`${keyPrefix}-${k++}`}
        data-search-match={r.isSearch ? 'true' : undefined}
        className={
          r.isSearch
            ? 'rounded-[2px] bg-yellow-300/85 text-zinc-950 font-semibold ring-1 ring-amber-400 px-0.5'
            : (MARK_STYLES[r.color] ?? MARK_STYLES.yellow)
        }
      >
        {text.slice(s - baseOffset, e - baseOffset)}
      </mark>
    )
    cursor = e
  }
  if (cursor < endOffset) out.push(text.slice(cursor - baseOffset))
  return <>{out}</>
}

function renderHighlightedAst(
  node: AstNode,
  stylesheet: Record<string, React.CSSProperties>,
  ranges: SpanRange[],
  cursorRef: { pos: number },
  key: string
): ReactNode {
  if (node.type === 'text') {
    const val = node.value ?? ''
    const start = cursorRef.pos
    cursorRef.pos += val.length
    return <Fragment key={key}>{renderTextWithRanges(val, start, ranges, key)}</Fragment>
  }

  const children = (node.children ?? []).map((child, idx) =>
    renderHighlightedAst(child, stylesheet, ranges, cursorRef, `${key}-${idx}`)
  )

  const classNames = Array.isArray(node.properties?.className)
    ? (node.properties!.className as string[])
    : []
  const inlineStyle: React.CSSProperties = {}
  for (const cls of classNames) {
    if (stylesheet[cls]) Object.assign(inlineStyle, stylesheet[cls])
  }

  return (
    <span key={key} style={inlineStyle} className={classNames.join(' ')}>
      {children}
    </span>
  )
}

export default function CodeBlock({
  code,
  language = 'java',
  highlights = [],
  blockKey,
  searchQuery = '',
}: {
  code: string
  language?: string
  highlights?: CodeHighlight[]
  blockKey?: string
  searchQuery?: string
}) {
  const [copied, setCopied] = useState(false)

  const scopedHighlights = useMemo(
    () => highlights.filter((hl) => !hl.blockKey || !blockKey || hl.blockKey === blockKey),
    [highlights, blockKey]
  )

  const matchedCount = useMemo(() => {
    if (!scopedHighlights.length) return 0
    return scopedHighlights.filter((hl) =>
      hl.text
        .split('\n')
        .map((s) => s.trim())
        .some((p) => p.length >= 2 && code.includes(p))
    ).length
  }, [code, scopedHighlights])

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      /* clipboard unavailable */
    }
  }

  return (
    <div data-hl-block={blockKey} className="relative group rounded-lg overflow-hidden border border-zinc-700/50">
      <div className="flex items-center justify-between bg-zinc-900 px-4 py-2 border-b border-zinc-700/50">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-emerald-400 uppercase tracking-wider">{language}</span>
          {matchedCount > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 border border-amber-400/40 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
              <Highlighter className="h-2.5 w-2.5" />
              {matchedCount} highlighted
            </span>
          )}
        </div>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-emerald-400 transition-colors px-2 py-1 rounded"
          aria-label="Copy code"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5" /> Copied!
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" /> Copy
            </>
          )}
        </button>
      </div>
      <SyntaxHighlighter
        language={language === 'mongosh' || language === 'mongo' ? 'javascript' : language}
        style={oneDark}
        codeTagProps={{ style: { background: 'transparent' } }}
        customStyle={{
          margin: 0,
          fontSize: '0.8rem',
          background: '#18181b',
          maxHeight: '480px',
        }}
        wrapLines={true}
        wrapLongLines={false}
        renderer={({ rows, stylesheet, useInlineStyles }) =>
          rows.map((row, idx) => {
            if (!scopedHighlights.length && searchQuery.trim().length < 2) {
              return createElement({ node: row, stylesheet, useInlineStyles, key: `r-${idx}` })
            }
            const lineText = getAstText(row as AstNode)
            const ranges = findLineRanges(lineText, scopedHighlights, searchQuery)
            if (ranges.length === 0) {
              return createElement({ node: row, stylesheet, useInlineStyles, key: `r-${idx}` })
            }
            return (
              <Fragment key={`r-${idx}`}>
                {renderHighlightedAst(row as AstNode, stylesheet, ranges, { pos: 0 }, `hl-${idx}`)}
              </Fragment>
            )
          })
        }
      >
        {code}
      </SyntaxHighlighter>
    </div>
  )
}
