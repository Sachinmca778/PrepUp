'use client'

import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism'
import { Check, Copy } from 'lucide-react'
import { useMemo, useState } from 'react'

type CodeHighlight = {
  id: string
  text: string
  color: 'yellow' | 'green' | 'blue' | 'pink'
}

const LINE_HL_STYLES: Record<CodeHighlight['color'], { bg: string; border: string }> = {
  yellow: { bg: 'rgba(250, 204, 21, 0.18)', border: '#eab308' },
  green: { bg: 'rgba(52, 211, 153, 0.18)', border: '#10b981' },
  blue: { bg: 'rgba(56, 189, 248, 0.18)', border: '#0ea5e9' },
  pink: { bg: 'rgba(251, 113, 133, 0.18)', border: '#f43f5e' },
}

export default function CodeBlock({
  code,
  language = 'java',
  highlights = [],
}: {
  code: string
  language?: string
  highlights?: CodeHighlight[]
}) {
  const [copied, setCopied] = useState(false)

  const highlightedLineColors = useMemo(() => {
    const map = new Map<number, CodeHighlight['color']>()
    if (!highlights.length) return map
    const lines = code.split('\n')
    for (let i = 0; i < lines.length; i++) {
      const lineTrim = lines[i].trim()
      if (lineTrim.length < 2) continue
      for (const hl of highlights) {
        const hlLines = hl.text
          .split('\n')
          .map((s) => s.trim())
          .filter((s) => s.length >= 2)
        if (hlLines.some((part) => lineTrim.includes(part) || part.includes(lineTrim))) {
          map.set(i + 1, hl.color)
          break
        }
      }
    }
    return map
  }, [code, highlights])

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
    <div className="relative group rounded-lg overflow-hidden border border-zinc-700/50">
      <div className="flex items-center justify-between bg-zinc-900 px-4 py-2 border-b border-zinc-700/50">
        <span className="text-xs font-medium text-emerald-400 uppercase tracking-wider">{language}</span>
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
        language={language}
        style={oneDark}
        customStyle={{
          margin: 0,
          fontSize: '0.8rem',
          background: '#18181b',
          maxHeight: '480px',
        }}
        wrapLines={highlightedLineColors.size > 0}
        lineProps={(lineNumber: number) => {
          const color = highlightedLineColors.get(lineNumber)
          if (!color) return {}
          const st = LINE_HL_STYLES[color] ?? LINE_HL_STYLES.yellow
          return {
            style: {
              display: 'block',
              backgroundColor: st.bg,
              borderLeft: `3px solid ${st.border}`,
              paddingLeft: '6px',
              marginLeft: '-9px',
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
