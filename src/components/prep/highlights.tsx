'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Highlighter, Copy, Trash2, X } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

/**
 * Persistent text highlighting — "highlight while you read".
 *
 * Select any text inside an answer/explanation -> a floating toolbar appears
 * (4 colors + copy). Highlights are saved to the database per question and
 * rendered as real React <mark> elements by RichContent (via context), so
 * nothing fights over the DOM. Click an existing highlight to recolor or
 * remove it.
 */

export type HighlightItem = {
  id: number
  questionId: number
  field: string
  text: string
  color: string
  createdAt: string
}

export const HL_COLORS: Record<string, { dot: string; mark: string; label: string }> = {
  yellow: {
    dot: 'bg-amber-400',
    mark: 'rounded-[2px] bg-amber-200/90 text-amber-950 dark:bg-amber-400/30 dark:text-amber-50',
    label: 'Yellow',
  },
  green: {
    dot: 'bg-emerald-400',
    mark: 'rounded-[2px] bg-emerald-200/90 text-emerald-950 dark:bg-emerald-400/30 dark:text-emerald-50',
    label: 'Green',
  },
  blue: {
    dot: 'bg-sky-400',
    mark: 'rounded-[2px] bg-sky-200/90 text-sky-950 dark:bg-sky-400/30 dark:text-sky-50',
    label: 'Blue',
  },
  pink: {
    dot: 'bg-pink-400',
    mark: 'rounded-[2px] bg-pink-200/90 text-pink-950 dark:bg-pink-400/30 dark:text-pink-50',
    label: 'Pink',
  },
}

export const HL_COLOR_KEYS = Object.keys(HL_COLORS)

// ---------------- context (Highlightable -> RichContent) ----------------

type HLContextValue = {
  items: HighlightItem[]
  onMarkClick: (e: React.MouseEvent, hl: HighlightItem) => void
}

const HLContext = createContext<HLContextValue | null>(null)

export function useHL(): HLContextValue | null {
  return useContext(HLContext)
}

// ---------------- module-level cache (shared across components) ----------------

const cache = new Map<number, HighlightItem[]>()
const inFlight = new Set<number>()
const subs = new Map<number, Set<() => void>>()

function emit(qid: number) {
  subs.get(qid)?.forEach((fn) => fn())
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('preppup-highlights-changed'))
  }
}

function setCache(qid: number, list: HighlightItem[]) {
  cache.set(qid, list)
  emit(qid)
}

export function useQuestionHighlights(questionId: number | undefined) {
  const [items, setItems] = useState<HighlightItem[]>(() =>
    questionId ? cache.get(questionId) ?? [] : []
  )
  const [ready, setReady] = useState(() => (questionId ? cache.has(questionId) : true))

  useEffect(() => {
    if (!questionId) return
    let alive = true
    const sync = () => {
      if (!alive) return
      setItems([...(cache.get(questionId) ?? [])])
      setReady(true)
    }
    sync()
    if (!cache.has(questionId) && !inFlight.has(questionId)) {
      inFlight.add(questionId)
      fetch(`/api/highlights?questionId=${questionId}`)
        .then((r) => (r.ok ? r.json() : []))
        .then((list: HighlightItem[]) => {
          inFlight.delete(questionId)
          if (!alive) return
          cache.set(questionId, list)
          sync()
        })
        .catch(() => {
          inFlight.delete(questionId)
        })
    }
    const set = subs.get(questionId) ?? new Set<() => void>()
    set.add(sync)
    subs.set(questionId, set)
    return () => {
      alive = false
      set.delete(sync)
    }
  }, [questionId])

  const add = useCallback(
    async (qid: number, field: string, text: string, color: string) => {
      const temp: HighlightItem = {
        id: -Date.now(),
        questionId: qid,
        field,
        text,
        color,
        createdAt: new Date().toISOString(),
      }
      const before = cache.get(qid) ?? []
      setCache(qid, [...before, temp])
      try {
        const res = await fetch('/api/highlights', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ questionId: qid, field, text, color }),
        })
        if (!res.ok) throw new Error()
        const saved: HighlightItem = await res.json()
        setCache(qid, [...(cache.get(qid) ?? []).filter((h) => h.id !== temp.id), saved])
        return true
      } catch {
        setCache(qid, (cache.get(qid) ?? []).filter((h) => h.id !== temp.id))
        return false
      }
    },
    []
  )

  const recolor = useCallback(async (id: number, qid: number, color: string) => {
    setCache(qid, (cache.get(qid) ?? []).map((h) => (h.id === id ? { ...h, color } : h)))
    try {
      await fetch('/api/highlights', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, color }),
      })
    } catch {
      /* keep optimistic state */
    }
  }, [])

  const remove = useCallback(async (id: number, qid: number) => {
    setCache(qid, (cache.get(qid) ?? []).filter((h) => h.id !== id))
    try {
      await fetch(`/api/highlights?id=${id}`, { method: 'DELETE' })
    } catch {
      /* keep optimistic state */
    }
  }, [])

  const clearAll = useCallback(async (qid: number) => {
    setCache(qid, [])
    try {
      await fetch(`/api/highlights?questionId=${qid}`, { method: 'DELETE' })
    } catch {
      /* keep optimistic state */
    }
  }, [])

  return { items, ready, add, recolor, remove, clearAll }
}

// ---------------- component ----------------

type MenuState =
  | { mode: 'sel'; x: number; y: number; text: string; blockTexts: string[] }
  | { mode: 'mark'; x: number; y: number; id: number; text: string; color: string }
  | null

const BLOCK_SELECTOR = 'p, li, td, th, h1, h2, h3, h4, h5, pre'

/**
 * Split a selection into per-block texts so a selection spanning several
 * paragraphs behaves like a real document highlighter: every paragraph gets
 * its own mark.
 *
 * NOTE on compareBoundaryPoints (DOM spec naming is confusing):
 *   START_TO_END compares THIS range's END with the other's START
 *   END_TO_START compares THIS range's START with the other's END
 */
function getPerBlockTexts(content: HTMLElement, sel: Range): { texts: string[]; full: string } {
  const blocks = Array.from(content.querySelectorAll(BLOCK_SELECTOR)) as HTMLElement[]
  const texts: string[] = []

  // selection intersects block  <=>  sel.start < block.end  AND  sel.end > block.start
  const intersectsBlock = (block: Range) =>
    sel.compareBoundaryPoints(Range.END_TO_START, block) < 0 &&
    sel.compareBoundaryPoints(Range.START_TO_END, block) > 0

  for (const blockEl of blocks) {
    const blockRange = document.createRange()
    blockRange.selectNodeContents(blockEl)
    if (!intersectsBlock(blockRange)) continue

    const r = document.createRange()
    // start = later of (selection start, block start)
    if (sel.compareBoundaryPoints(Range.START_TO_START, blockRange) >= 0) {
      r.setStart(sel.startContainer, sel.startOffset)
    } else {
      r.setStart(blockEl, 0)
    }
    // end = earlier of (selection end, block end)
    if (sel.compareBoundaryPoints(Range.END_TO_END, blockRange) <= 0) {
      r.setEnd(sel.endContainer, sel.endOffset)
    } else {
      r.setEnd(blockEl, blockEl.childNodes.length)
    }
    const text = r.toString().replace(/\s+/g, ' ').trim()
    if (text.length >= 2 && text.length <= 400) texts.push(text)
  }

  const full = sel.toString().replace(/\s+/g, ' ').trim()
  // if no block boundaries matched (rare), fall back to the whole selection
  if (texts.length === 0 && full.length >= 2 && full.length <= 400) texts.push(full)
  return { texts: [...new Set(texts)], full }
}

export function useEverHighlighted(): boolean {
  return useSyncExternalStore(
    (cb) => {
      window.addEventListener('preppup-hl-created', cb)
      window.addEventListener('storage', cb)
      return () => {
        window.removeEventListener('preppup-hl-created', cb)
        window.removeEventListener('storage', cb)
      }
    },
    () => {
      try {
        return localStorage.getItem('preppup-hl-seen') === '1'
      } catch {
        return false
      }
    },
    () => false
  )
}

export default function Highlightable({
  questionId,
  field = 'answer',
  hint = true,
  meta = false,
  className = '',
  children,
}: {
  questionId: number | undefined
  field?: string
  /** show the "select text to highlight" hint until the user makes their first highlight ever */
  hint?: boolean
  /** show a footer with count + clear-all (used in Question Bank) */
  meta?: boolean
  className?: string
  children: ReactNode
}) {
  const rootRef = useRef<HTMLDivElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const { items, add, recolor, remove, clearAll } = useQuestionHighlights(questionId)
  const { toast } = useToast()
  const ever = useEverHighlighted()
  const [menu, setMenu] = useState<MenuState>(null)

  const fieldItems = useMemo(() => items.filter((h) => h.field === field), [items, field])
  const totalCount = items.length

  // floating menu: selection inside the content area
  useEffect(() => {
    const onSelect = () => {
      const root = rootRef.current
      const content = root?.querySelector('[data-hl-content]')
      const sel = window.getSelection()
      if (!root || !content || !sel || sel.rangeCount === 0) return
      if (sel.isCollapsed) return // keep open until pointer-down elsewhere
      const range = sel.getRangeAt(0)
      if (!content.contains(range.commonAncestorContainer)) return
      const rawText = sel.toString()
      const text = rawText.replace(/\s+/g, ' ').trim()
      if (!text || text.length < 2 || text.length > 900) return
      const anchor =
        range.commonAncestorContainer.nodeType === 3
          ? range.commonAncestorContainer.parentElement
          : (range.commonAncestorContainer as HTMLElement)
      // only bail for genuinely interactive elements — a card wrapper with
      // role="button" (flashcards) must still allow text selection
      if (anchor?.closest('button, a, input, textarea, select')) return
      const rect = range.getBoundingClientRect()
      const { texts } = getPerBlockTexts(content as HTMLElement, range)
      setMenu({ mode: 'sel', x: rect.left + rect.width / 2, y: rect.top, text, blockTexts: texts })
    }
    document.addEventListener('selectionchange', onSelect)
    return () => document.removeEventListener('selectionchange', onSelect)
  }, [])

  // close menu: pointer down outside it, scroll, escape
  useEffect(() => {
    if (!menu) return
    const onDown = (e: PointerEvent) => {
      const t = e.target as HTMLElement
      if (menuRef.current?.contains(t)) return
      // clicking another mark should reopen on that mark (handled by mark onClick)
      if (t.closest?.('mark[data-hl]')) return
      setMenu(null)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenu(null)
    }
    const onScroll = () => setMenu(null)
    document.addEventListener('pointerdown', onDown, true)
    document.addEventListener('keydown', onKey)
    window.addEventListener('scroll', onScroll, true)
    window.addEventListener('resize', onScroll)
    return () => {
      document.removeEventListener('pointerdown', onDown, true)
      document.removeEventListener('keydown', onKey)
      window.removeEventListener('scroll', onScroll, true)
      window.removeEventListener('resize', onScroll)
    }
  }, [menu])

  const handleMarkClick = useCallback(
    (e: React.MouseEvent, hl: HighlightItem) => {
      if (!questionId) return
      // if the user just dragged a selection over this mark, let the selection menu win
      const sel = window.getSelection()
      if (sel && sel.toString().trim().length > 0) return
      e.preventDefault()
      e.stopPropagation()
      setMenu({
        mode: 'mark',
        x: e.clientX,
        y: e.clientY,
        id: hl.id,
        text: hl.text,
        color: hl.color,
      })
    },
    [questionId]
  )

  const ctxValue = useMemo<HLContextValue>(
    () => ({ items: fieldItems, onMarkClick: handleMarkClick }),
    [fieldItems, handleMarkClick]
  )

  const applyColor = async (color: string) => {
    if (!questionId || !menu || menu.mode !== 'sel' || menu.blockTexts.length === 0) return
    const texts = menu.blockTexts
    setMenu(null)
    window.getSelection()?.removeAllRanges()
    let ok = 0
    for (const t of texts) {
      if (await add(questionId, field, t, color)) ok++
    }
    if (ok > 0) {
      try {
        localStorage.setItem('preppup-hl-seen', '1')
      } catch {
        /* ignore */
      }
      window.dispatchEvent(new CustomEvent('preppup-hl-created'))
      if (ok < texts.length) {
        toast({ title: `Highlighted ${ok}/${texts.length} sections` })
      }
    } else {
      toast({ title: 'Could not save highlight', variant: 'destructive' })
    }
  }

  const recolorMark = async (color: string) => {
    if (!menu || menu.mode !== 'mark' || !questionId) return
    const { id, color: oldColor } = menu
    if (color === oldColor) {
      setMenu(null)
      return
    }
    setMenu(null)
    await recolor(id, questionId, color)
  }

  const removeMark = async () => {
    if (!menu || menu.mode !== 'mark' || !questionId) return
    const id = menu.id
    setMenu(null)
    await remove(id, questionId)
  }

  const copyText = (text: string) => {
    navigator.clipboard?.writeText(text)
    setMenu(null)
    toast({ title: 'Copied' })
  }

  const stop = (e: React.MouseEvent) => e.stopPropagation()

  // menu coordinates -> viewport-clamped
  const vw = typeof window !== 'undefined' ? window.innerWidth : 400
  const menuX = menu ? Math.min(Math.max(menu.x, 140), vw - 140) : 0
  const menuY = menu ? Math.max(menu.y, 70) : 0

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <HLContext.Provider value={ctxValue}>
        <div data-hl-content>{children}</div>
      </HLContext.Provider>

      {hint && !ever && totalCount === 0 && (
        <p className="mt-2 flex items-center gap-1.5 text-[11px] text-muted-foreground/80 select-none">
          <Highlighter className="h-3 w-3 text-amber-500" />
          Tip: select any text — even across paragraphs — to highlight it like a document
        </p>
      )}

      {meta && totalCount > 0 && questionId && (
        <div className="mt-2 flex items-center gap-2 text-[11px] text-muted-foreground select-none">
          <span className="inline-flex items-center gap-1">
            <Highlighter className="h-3 w-3 text-amber-500" />
            {totalCount} highlight{totalCount > 1 ? 's' : ''} saved
          </span>
          <button
            className="underline underline-offset-2 hover:text-rose-600 transition-colors"
            onClick={(e) => {
              e.stopPropagation()
              clearAll(questionId)
            }}
          >
            Clear all
          </button>
        </div>
      )}

      {menu &&
        createPortal(
          <div
            ref={menuRef}
            className="fixed z-[70] -translate-x-1/2 -translate-y-[calc(100%+10px)] rounded-xl border border-border bg-popover/95 backdrop-blur px-2 py-1.5 shadow-xl select-none animate-in fade-in-0 zoom-in-95"
            style={{ left: menuX, top: menuY }}
            onMouseDown={stop}
            onClick={stop}
          >
            <div className="flex items-center gap-1">
              {menu.mode === 'sel' ? (
                <>
                  {menu.blockTexts.length > 1 && (
                    <span className="px-1.5 text-[10px] font-semibold text-muted-foreground whitespace-nowrap self-center">
                      {menu.blockTexts.length} sections
                    </span>
                  )}
                  {HL_COLOR_KEYS.map((c) => (
                    <button
                      key={c}
                      aria-label={`Highlight ${HL_COLORS[c].label}`}
                      title={`Highlight ${HL_COLORS[c].label}${menu.blockTexts.length > 1 ? ` (${menu.blockTexts.length} sections)` : ''}`}
                      className={`h-7 w-7 rounded-full ${HL_COLORS[c].dot} transition-transform hover:scale-110 ring-2 ring-transparent hover:ring-foreground/20`}
                      onClick={() => applyColor(c)}
                    />
                  ))}
                  <span className="mx-0.5 h-5 w-px bg-border" />
                  <button
                    aria-label="Copy selected text"
                    title="Copy"
                    className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-muted"
                    onClick={() => copyText(menu.text)}
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                </>
              ) : (
                <>
                  {HL_COLOR_KEYS.map((c) => (
                    <button
                      key={c}
                      aria-label={`Recolor ${HL_COLORS[c].label}`}
                      title={HL_COLORS[c].label}
                      className={`h-7 w-7 rounded-full ${HL_COLORS[c].dot} transition-transform hover:scale-110 ${
                        menu.color === c ? 'ring-2 ring-foreground/50 ring-offset-1' : 'ring-2 ring-transparent'
                      }`}
                      onClick={() => recolorMark(c)}
                    />
                  ))}
                  <span className="mx-0.5 h-5 w-px bg-border" />
                  <button
                    aria-label="Copy highlighted text"
                    title="Copy"
                    className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-muted"
                    onClick={() => copyText(menu.text)}
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                  <button
                    aria-label="Remove highlight"
                    title="Remove highlight"
                    className="flex h-7 w-7 items-center justify-center rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50"
                    onClick={removeMark}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    aria-label="Close"
                    className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-muted"
                    onClick={() => setMenu(null)}
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </>
              )}
            </div>
          </div>,
          document.body
        )}
    </div>
  )
}
