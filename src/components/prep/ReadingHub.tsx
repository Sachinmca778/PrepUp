'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  BookOpenText,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Circle,
  Clock,
  Copy,
  FolderOpen,
  Highlighter,
  ListTree,
  Loader2,
  Maximize2,
  Minimize2,
  Search,
  Trash2,
  X,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import MarkdownReader, {
  extractHeadings,
  type HighlightColor,
  type ReadingHighlight,
} from './MarkdownReader'
import { setStudyContext } from './study-context'

type DocMeta = {
  id: string
  fileName: string
  title: string
  sizeBytes: number
}

type TopicMeta = {
  name: string
  docs: DocMeta[]
}

type PhaseMeta = {
  id: string
  label: string
  topics: TopicMeta[]
}

const READ_STORAGE_KEY = 'prepup_reading_done_v1'
const LAST_DOC_KEY = 'prepup_reading_last_doc_v1'
const HIGHLIGHTS_KEY = 'prepup_reading_highlights_v1'

const HL_DOT_COLORS: { color: HighlightColor; label: string; cls: string }[] = [
  { color: 'yellow', label: 'Yellow', cls: 'bg-amber-400 hover:ring-amber-300' },
  { color: 'green', label: 'Green', cls: 'bg-emerald-400 hover:ring-emerald-300' },
  { color: 'blue', label: 'Blue', cls: 'bg-sky-400 hover:ring-sky-300' },
  { color: 'pink', label: 'Pink', cls: 'bg-rose-400 hover:ring-rose-300' },
]

export default function ReadingHub() {
  const [phases, setPhases] = useState<PhaseMeta[]>([])
  const [loadingManifest, setLoadingManifest] = useState(true)
  const [selectedPhaseId, setSelectedPhaseId] = useState<string>('phase-1-java-fundamentals')
  const [expandedTopics, setExpandedTopics] = useState<Record<string, boolean>>({})
  const [activeDoc, setActiveDoc] = useState<{ phaseLabel: string; topicName: string; doc: DocMeta } | null>(null)
  const [content, setContent] = useState<string>('')
  const [loadingDoc, setLoadingDoc] = useState(false)
  const [search, setSearch] = useState('')
  const [readIds, setReadIds] = useState<string[]>([])
  const [fontSize, setFontSize] = useState<'sm' | 'md' | 'lg'>('md')
  const [showToc, setShowToc] = useState(false)
  const [showSidebarMobile, setShowSidebarMobile] = useState(true)
  const [focusMode, setFocusMode] = useState(false)
  const [highlights, setHighlights] = useState<ReadingHighlight[]>([])
  const [showHighlights, setShowHighlights] = useState(false)
  const [selectedText, setSelectedText] = useState<string>('')
  const [selectedBlockKey, setSelectedBlockKey] = useState<string | undefined>(undefined)
  const [selPos, setSelPos] = useState<{ top: number; left: number } | null>(null)
  const [scrollPct, setScrollPct] = useState(0)
  const articleRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setStudyContext({ source: 'reading' })
  }, [])

  // Load read progress & highlights
  useEffect(() => {
    const id = window.setTimeout(() => {
      try {
        const raw = localStorage.getItem(READ_STORAGE_KEY)
        if (raw) {
          const parsed = JSON.parse(raw)
          if (Array.isArray(parsed)) setReadIds(parsed.map(String))
        }
        const rawHl = localStorage.getItem(HIGHLIGHTS_KEY)
        if (rawHl) {
          const parsedHl = JSON.parse(rawHl)
          if (Array.isArray(parsedHl)) setHighlights(parsedHl)
        }
      } catch {
        /* ignore */
      }
    }, 0)
    return () => window.clearTimeout(id)
  }, [])

  // Track window scroll progress over the article
  useEffect(() => {
    const onScroll = () => {
      const el = articleRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const total = Math.max(1, el.offsetHeight - window.innerHeight * 0.6)
      const passed = Math.max(0, -rect.top)
      setScrollPct(Math.min(100, Math.round((passed / total) * 100)))
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [activeDoc])

  // Fetch manifest
  useEffect(() => {
    let active = true
    fetch('/api/reading')
      .then((r) => (r.ok ? r.json() : { phases: [] }))
      .then((d: { phases?: PhaseMeta[] }) => {
        if (!active) return
        const list = d.phases ?? []
        setPhases(list)
        setLoadingManifest(false)
        if (list.length > 0) {
          let lastId: string | null = null
          try {
            lastId = localStorage.getItem(LAST_DOC_KEY)
          } catch {
            /* ignore */
          }
          // Restore last opened doc or pick first doc of Phase 1
          let picked: { phase: PhaseMeta; topic: TopicMeta; doc: DocMeta } | null = null
          if (lastId) {
            for (const ph of list) {
              for (const tp of ph.topics) {
                const match = tp.docs.find((x) => x.id === lastId)
                if (match) {
                  picked = { phase: ph, topic: tp, doc: match }
                  break
                }
              }
              if (picked) break
            }
          }
          if (!picked) {
            const ph = list[0]
            const tp = ph.topics[0]
            if (tp && tp.docs[0]) picked = { phase: ph, topic: tp, doc: tp.docs[0] }
          }
          if (picked) {
            setSelectedPhaseId(picked.phase.id)
            setExpandedTopics({ [`${picked.phase.id}::${picked.topic.name}`]: true })
            setActiveDoc({ phaseLabel: picked.phase.label, topicName: picked.topic.name, doc: picked.doc })
          }
        }
      })
      .catch(() => {
        if (active) setLoadingManifest(false)
      })
    return () => {
      active = false
    }
  }, [])

  // Fetch active markdown content (with sessionStorage cache)
  useEffect(() => {
    if (!activeDoc) return
    const docId = activeDoc.doc.id
    try {
      localStorage.setItem(LAST_DOC_KEY, docId)
    } catch {
      /* ignore */
    }
    let active = true
    const cacheKey = `prepup_rd_${docId}`
    try {
      const cached = sessionStorage.getItem(cacheKey)
      if (cached) {
        Promise.resolve().then(() => {
          if (!active) return
          setContent(cached)
          setLoadingDoc(false)
        })
        return () => {
          active = false
        }
      }
    } catch {
      /* ignore */
    }
    Promise.resolve().then(() => {
      if (active) setLoadingDoc(true)
    })
    fetch(`/api/reading?id=${encodeURIComponent(docId)}`)
      .then((r) => (r.ok ? r.json() : { content: 'Failed to load document.' }))
      .then((d: { content?: string }) => {
        if (!active) return
        const md = d.content ?? ''
        setContent(md)
        setLoadingDoc(false)
        try {
          sessionStorage.setItem(cacheKey, md)
        } catch {
          /* ignore */
        }
      })
      .catch(() => {
        if (active) setLoadingDoc(false)
      })
    return () => {
      active = false
    }
  }, [activeDoc])

  const readSet = useMemo(() => new Set(readIds), [readIds])

  const toggleRead = useCallback((docId: string) => {
    setReadIds((prev) => {
      const next = prev.includes(docId) ? prev.filter((x) => x !== docId) : [...prev, docId]
      try {
        localStorage.setItem(READ_STORAGE_KEY, JSON.stringify(next))
      } catch {
        /* ignore */
      }
      return next
    })
  }, [])

  const flatDocs = useMemo(() => {
    const out: { phaseId: string; phaseLabel: string; topicName: string; doc: DocMeta }[] = []
    for (const ph of phases) {
      for (const tp of ph.topics) {
        for (const d of tp.docs) {
          out.push({ phaseId: ph.id, phaseLabel: ph.label, topicName: tp.name, doc: d })
        }
      }
    }
    return out
  }, [phases])

  const currentPhase = useMemo(
    () => phases.find((p) => p.id === selectedPhaseId) ?? phases[0] ?? null,
    [phases, selectedPhaseId]
  )

  const filteredTopics = useMemo(() => {
    if (!currentPhase) return []
    const q = search.trim().toLowerCase()
    if (!q) return currentPhase.topics
    return currentPhase.topics
      .map((tp) => {
        const tpMatches = tp.name.toLowerCase().includes(q)
        const docs = tpMatches
          ? tp.docs
          : tp.docs.filter((d) => d.title.toLowerCase().includes(q) || d.fileName.toLowerCase().includes(q))
        return { ...tp, docs }
      })
      .filter((tp) => tp.docs.length > 0)
  }, [currentPhase, search])

  const headings = useMemo(() => extractHeadings(content), [content])

  const docHighlights = useMemo(
    () => (activeDoc ? highlights.filter((h) => h.docId === activeDoc.doc.id) : []),
    [highlights, activeDoc]
  )

  const readTimeMin = useMemo(() => {
    const words = content.trim().split(/\s+/).filter(Boolean).length
    return Math.max(1, Math.ceil(words / 180))
  }, [content])

  const addHighlight = useCallback(
    (color: HighlightColor) => {
      const text = selectedText.trim()
      if (!activeDoc || text.length < 2) return
      const nextItem: ReadingHighlight = {
        id: `hl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        docId: activeDoc.doc.id,
        text,
        color,
        blockKey: selectedBlockKey,
        createdAt: Date.now(),
      }
      setHighlights((prev) => {
        const next = [nextItem, ...prev]
        try {
          localStorage.setItem(HIGHLIGHTS_KEY, JSON.stringify(next))
        } catch {
          /* ignore */
        }
        return next
      })
      setSelectedText('')
      setSelectedBlockKey(undefined)
      setSelPos(null)
      window.getSelection()?.removeAllRanges()
    },
    [activeDoc, selectedText, selectedBlockKey]
  )

  const removeHighlight = useCallback((id: string) => {
    setHighlights((prev) => {
      const next = prev.filter((h) => h.id !== id)
      try {
        localStorage.setItem(HIGHLIGHTS_KEY, JSON.stringify(next))
      } catch {
        /* ignore */
      }
      return next
    })
  }, [])

  const handleSelectionCheck = () => {
    const selection = window.getSelection()
    const sel = selection?.toString().trim() ?? ''
    if (sel.length >= 2 && sel.length <= 2000 && selection && selection.rangeCount > 0) {
      const anchor = selection.anchorNode
      const el = anchor instanceof Element ? anchor : anchor?.parentElement
      const bk = el?.closest('[data-hl-block]')?.getAttribute('data-hl-block') ?? undefined
      const rect = selection.getRangeAt(0).getBoundingClientRect()
      setSelectedText(sel)
      setSelectedBlockKey(bk)
      setSelPos({
        top: Math.max(12, rect.top - 46),
        left: Math.min(window.innerWidth - 130, Math.max(130, rect.left + rect.width / 2)),
      })
    } else {
      setSelectedText('')
      setSelectedBlockKey(undefined)
      setSelPos(null)
    }
  }

  const currentIndex = useMemo(
    () => (activeDoc ? flatDocs.findIndex((x) => x.doc.id === activeDoc.doc.id) : -1),
    [flatDocs, activeDoc]
  )

  const openByIndex = (idx: number) => {
    const item = flatDocs[idx]
    if (!item) return
    setSelectedPhaseId(item.phaseId)
    setExpandedTopics((prev) => ({ ...prev, [`${item.phaseId}::${item.topicName}`]: true }))
    setActiveDoc({ phaseLabel: item.phaseLabel, topicName: item.topicName, doc: item.doc })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  if (loadingManifest) {
    return (
      <div className="rounded-xl border bg-card p-10 flex items-center justify-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" />
        Loading Reading Library…
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Phase Selector Header */}
      <div className="rounded-xl border bg-card p-3 sm:p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
              <BookOpenText className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-bold text-base sm:text-lg leading-tight">
                Reading Library
              </h2>
              <p className="text-xs text-muted-foreground">
                Exact notes from your learning workspace · {readIds.length}/{flatDocs.length} chapters read
              </p>
            </div>
          </div>

          <Button
            size="sm"
            variant="outline"
            className="lg:hidden h-8 text-xs"
            onClick={() => setShowSidebarMobile((v) => !v)}
          >
            {showSidebarMobile ? 'Hide Chapters' : 'Browse Chapters'}
          </Button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {phases.map((ph) => {
            const total = ph.topics.reduce((s, t) => s + t.docs.length, 0)
            const done = ph.topics.reduce(
              (s, t) => s + t.docs.filter((d) => readSet.has(d.id)).length,
              0
            )
            const active = ph.id === selectedPhaseId
            return (
              <Button
                key={ph.id}
                size="sm"
                variant={active ? 'default' : 'outline'}
                onClick={() => setSelectedPhaseId(ph.id)}
                className="h-8 text-xs gap-1.5"
              >
                <span>{ph.label}</span>
                <span className="font-mono opacity-75">
                  ({done}/{total})
                </span>
              </Button>
            )
          })}
        </div>
      </div>

      {/* Main 2-Pane Layout */}
      <div className={focusMode ? 'max-w-4xl mx-auto' : 'grid lg:grid-cols-[310px_1fr] gap-4 items-start'}>
        {/* Sidebar: Topics & Chapters */}
        {!focusMode && (
        <aside
          className={`rounded-xl border bg-card p-3 space-y-2.5 lg:sticky lg:top-28 lg:max-h-[calc(100vh-8rem)] lg:overflow-y-auto ${
            showSidebarMobile ? 'block' : 'hidden lg:block'
          }`}
        >
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter chapters..."
              className="h-8 pl-8 pr-7 text-xs"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="space-y-1">
            {filteredTopics.map((tp) => {
              const key = `${selectedPhaseId}::${tp.name}`
              const isOpen = Boolean(expandedTopics[key] || search.trim())
              const doneInTopic = tp.docs.filter((d) => readSet.has(d.id)).length
              return (
                <div key={tp.name} className="rounded-lg border border-border/60 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setExpandedTopics((prev) => ({ ...prev, [key]: !isOpen }))}
                    className="w-full flex items-center justify-between gap-2 px-2.5 py-2 text-xs font-semibold bg-muted/30 hover:bg-muted/60 text-left"
                  >
                    <span className="flex items-center gap-1.5 min-w-0">
                      <FolderOpen className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                      <span className="truncate">{tp.name}</span>
                    </span>
                    <span className="flex items-center gap-1 shrink-0 text-[10px] text-muted-foreground font-mono">
                      {doneInTopic}/{tp.docs.length}
                      <ChevronDown className={`h-3.5 w-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                    </span>
                  </button>

                  {isOpen && (
                    <div className="divide-y divide-border/40 bg-background">
                      {tp.docs.map((d) => {
                        const isActive = activeDoc?.doc.id === d.id
                        const isRead = readSet.has(d.id)
                        return (
                          <button
                            key={d.id}
                            type="button"
                            onClick={() => {
                              setActiveDoc({
                                phaseLabel: currentPhase?.label ?? '',
                                topicName: tp.name,
                                doc: d,
                              })
                              setShowSidebarMobile(false)
                              window.scrollTo({ top: 0, behavior: 'smooth' })
                            }}
                            className={`w-full flex items-center gap-2 px-2.5 py-2 text-xs text-left transition-colors ${
                              isActive
                                ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-semibold'
                                : 'hover:bg-muted/50'
                            }`}
                          >
                            {isRead ? (
                              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                            ) : (
                              <Circle className="h-3.5 w-3.5 text-muted-foreground/60 shrink-0" />
                            )}
                            <span className="truncate">{d.title}</span>
                          </button>
                        )
                      })}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </aside>
        )}

        {/* Reader Pane */}
        <section className="rounded-xl border bg-card p-4 sm:p-6 min-w-0 space-y-4">
          {activeDoc ? (
            <>
              {/* Scroll Progress Bar */}
              <div className="h-1 w-full rounded-full bg-muted overflow-hidden -mt-1">
                <div
                  className="h-full bg-emerald-500 transition-all duration-150"
                  style={{ width: `${scrollPct}%` }}
                />
              </div>

              {/* Reader Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                    <span className="truncate">{activeDoc.phaseLabel} · {activeDoc.topicName}</span>
                    <span className="inline-flex items-center gap-1 font-medium text-emerald-600 dark:text-emerald-400">
                      <Clock className="h-3 w-3" />~{readTimeMin} min read
                    </span>
                  </div>
                  <h3 className="font-bold text-base sm:text-lg truncate">
                    {activeDoc.doc.fileName}
                  </h3>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {/* Font size */}
                  <div className="inline-flex rounded-md border overflow-hidden">
                    {(['sm', 'md', 'lg'] as const).map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setFontSize(sz)}
                        className={`px-2 py-1 text-[11px] font-semibold uppercase ${
                          fontSize === sz ? 'bg-muted text-foreground' : 'text-muted-foreground hover:bg-muted/40'
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>

                  <Button
                    size="sm"
                    variant={showHighlights ? 'default' : 'outline'}
                    onClick={() => setShowHighlights((v) => !v)}
                    className="h-7 text-xs gap-1"
                  >
                    <Highlighter className="h-3.5 w-3.5 text-amber-500" />
                    Highlights ({docHighlights.length})
                  </Button>

                  {headings.length > 0 && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setShowToc((v) => !v)}
                      className="h-7 text-xs gap-1"
                    >
                      <ListTree className="h-3.5 w-3.5" />
                      TOC ({headings.length})
                    </Button>
                  )}

                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setFocusMode((v) => !v)}
                    title={focusMode ? 'Show chapter sidebar' : 'Focus mode (hide sidebar)'}
                    className="hidden lg:inline-flex h-7 text-xs gap-1"
                  >
                    {focusMode ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
                    {focusMode ? 'Sidebar' : 'Focus'}
                  </Button>

                  <Button
                    size="sm"
                    variant={readSet.has(activeDoc.doc.id) ? 'default' : 'outline'}
                    onClick={() => toggleRead(activeDoc.doc.id)}
                    className={`h-7 text-xs gap-1 ${
                      readSet.has(activeDoc.doc.id) ? 'bg-emerald-600 hover:bg-emerald-700 text-white' : ''
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {readSet.has(activeDoc.doc.id) ? 'Read' : 'Mark Read'}
                  </Button>
                </div>
              </div>

              {/* Floating Selection Highlight Popover (Right above the selected text) */}
              {selectedText &&
                selPos &&
                typeof document !== 'undefined' &&
                createPortal(
                  <div
                    style={{
                      position: 'fixed',
                      top: selPos.top,
                      left: selPos.left,
                      transform: 'translateX(-50%)',
                      zIndex: 90,
                    }}
                    onMouseDown={(e) => e.preventDefault()}
                    className="flex items-center gap-1.5 rounded-full border border-border bg-popover/95 backdrop-blur px-3 py-1.5 shadow-xl text-xs"
                  >
                    <Highlighter className="h-3.5 w-3.5 text-amber-500 mr-0.5" />
                    {HL_DOT_COLORS.map((c) => (
                      <button
                        key={c.color}
                        type="button"
                        onClick={() => addHighlight(c.color)}
                        title={`Highlight ${c.label}`}
                        className={`h-5 w-5 rounded-full ${c.cls} ring-2 ring-transparent transition-transform hover:scale-110`}
                      />
                    ))}
                    <span className="h-3.5 w-px bg-border mx-0.5" />
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(selectedText)
                        setSelectedText('')
                        setSelPos(null)
                      }}
                      title="Copy selected text"
                      className="text-muted-foreground hover:text-foreground p-0.5"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedText('')
                        setSelPos(null)
                      }}
                      className="text-muted-foreground hover:text-foreground p-0.5"
                      aria-label="Cancel highlight"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>,
                  document.body
                )}

              {/* Saved Highlights Panel */}
              {showHighlights && (
                <div className="rounded-lg border bg-muted/30 p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                      Saved Highlights in This Chapter ({docHighlights.length})
                    </p>
                    <span className="text-[11px] text-muted-foreground">
                      Tip: Select any text below to highlight it
                    </span>
                  </div>
                  {docHighlights.length === 0 ? (
                    <p className="text-xs text-muted-foreground">
                      No highlights yet. Select any phrase or line in the notes below and pick a color!
                    </p>
                  ) : (
                    <div className="space-y-1.5 max-h-52 overflow-y-auto">
                      {docHighlights.map((hl) => (
                        <div
                          key={hl.id}
                          className="flex items-start justify-between gap-2 rounded-md border bg-background px-2.5 py-1.5 text-xs"
                        >
                          <span className="line-clamp-2">{hl.text}</span>
                          <button
                            type="button"
                            onClick={() => removeHighlight(hl.id)}
                            className="text-muted-foreground hover:text-rose-500 shrink-0 p-0.5"
                            aria-label="Delete highlight"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Collapsible Table of Contents */}
              {showToc && headings.length > 0 && (
                <div className="rounded-lg border bg-muted/30 p-3 space-y-1 max-h-60 overflow-y-auto">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    Table of Contents
                  </p>
                  {headings.map((h) => (
                    <a
                      key={h.id}
                      href={`#${h.id}`}
                      onClick={() => setShowToc(false)}
                      className="block text-xs hover:text-emerald-600 dark:hover:text-emerald-400 truncate py-0.5"
                      style={{ paddingLeft: `${(h.level - 1) * 12}px` }}
                    >
                      {h.text}
                    </a>
                  ))}
                </div>
              )}

              {/* Document Body */}
              {loadingDoc ? (
                <div className="py-12 flex items-center justify-center gap-2 text-sm text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Loading chapter…
                </div>
              ) : (
                <div
                  ref={articleRef}
                  onMouseUp={handleSelectionCheck}
                  onKeyUp={handleSelectionCheck}
                  className="max-w-4xl"
                >
                  <MarkdownReader content={content} fontSize={fontSize} highlights={docHighlights} />
                </div>
              )}

              {/* Prev / Next Navigation */}
              <div className="flex items-center justify-between gap-2 pt-4 border-t">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={currentIndex <= 0}
                  onClick={() => openByIndex(currentIndex - 1)}
                  className="gap-1 text-xs"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </Button>
                <Badge variant="outline" className="text-[11px] font-mono">
                  {currentIndex + 1} / {flatDocs.length}
                </Badge>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={currentIndex < 0 || currentIndex >= flatDocs.length - 1}
                  onClick={() => openByIndex(currentIndex + 1)}
                  className="gap-1 text-xs"
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </>
          ) : (
            <div className="py-16 text-center text-sm text-muted-foreground">
              Select a chapter from the left sidebar to start reading.
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
