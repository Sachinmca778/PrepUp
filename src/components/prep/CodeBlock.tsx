'use client'

import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism'
import { Check, Copy, Highlighter } from 'lucide-react'
import { useMemo, useState } from 'react'

type CodeHighlight = {
  id: string
  text: string
  color: 'yellow' | 'green' | 'blue' | 'pink'
  blockKey?: string
}

const LINE_HL_STYLES: Record<CodeHighlight['color'], { bg: string; border: string; ring: string }> = {
  yellow: { bg: 'rgba(250, 204, 21, 0.38)', border: '#facc15', ring: 'rgba(250, 204, 21, 0.55)' },
  green: { bg: 'rgba(52, 211, 153, 0.35)', border: '#34d399', ring: 'rgba(52, 211, 153, 0.55)' },
  blue: { bg: 'rgba(56, 189, 248, 0.35)', border: '#38bdf8', ring: 'rgba(56, 189, 248, 0.55)' },
  pink: { bg: 'rgba(251, 113, 133, 0.35)', border: '#fb7185', ring: 'rgba(251, 113, 133, 0.55)' },
}

export default function CodeBlock({
  code,
  language = 'java',
  highlights = [],
  blockKey,
}: {
  code: string
  language?: string
  highlights?: CodeHighlight[]
  blockKey?: string
}) {
  const [copied, setCopied] = useState(false)

  const highlightedLineColors = useMemo(() => {
    const map = new Map<number, CodeHighlight['color']>()
    const scoped = highlights.filter((hl) => !hl.blockKey || !blockKey || hl.blockKey === blockKey)
    if (!scoped.length) return map
    const lines = code.split('\n')
    for (let i = 0; i < lines.length; i++) {
      const lineTrim = lines[i].trim()
      if (lineTrim.length < 2) continue
      for (const hl of scoped) {
        const hlLines = hl.text
          .split('\n')
          .map((s) => s.trim())
          .filter((s) => s.length >= 3)
        if (hlLines.some((part) => lineTrim.includes(part))) {
          map.set(i + 1, hl.color)
          break
        }
      }
    }
    return map
  }, [code, highlights, blockKey])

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
          {highlightedLineColors.size > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 border border-amber-400/40 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
              <Highlighter className="h-2.5 w-2.5" />
              {highlightedLineColors.size} {highlightedLineColors.size === 1 ? 'line' : 'lines'} highlighted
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
        lineProps={(lineNumber: number) => {
          const color = highlightedLineColors.get(lineNumber)
          if (!color) return { style: { display: 'block' } }
          const st = LINE_HL_STYLES[color] ?? LINE_HL_STYLES.yellow
          return {
            style: {
              display: 'block',
              width: '100%',
              backgroundColor: st.bg,
              borderLeft: `4px solid ${st.border}`,
              boxShadow: `inset 0 0 0 1px ${st.ring}`,
              borderRadius: '3px',
              paddingLeft: '8px',
              marginLeft: '-12px',
              paddingRight: '8px',
            },
          }
        }}
        wrapLongLines={false}
      >
        {code}
      </SyntaxHighlighter>
    </div>
  )
}
