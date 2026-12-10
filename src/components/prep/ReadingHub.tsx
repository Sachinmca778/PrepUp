'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  BookOpenText,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Circle,
  Clock,
  Columns2,
  Copy,
  FolderOpen,
  Highlighter,
  ImagePlus,
  ListTree,
  Loader2,
  Maximize2,
  Minimize2,
  PanelLeftClose,
  PanelLeftOpen,
  Pause,
  Pencil,
  Play,
  RotateCcw,
  Save,
  Search,
  SlidersHorizontal,
  Star,
  Timer,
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
import { htmlToMarkdown } from '@/lib/html-to-markdown'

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
const STARRED_STORAGE_KEY = 'prepup_reading_starred_v1'
const TIME_STORAGE_KEY = 'prepup_reading_time_v1'
const LAST_DOC_KEY = 'prepup_reading_last_doc_v1'
const HIGHLIGHTS_KEY = 'prepup_reading_highlights_v1'

function formatStopwatch(totalSec: number): string {
  const s = Math.max(0, Math.floor(totalSec))
  const hrs = Math.floor(s / 3600)
  const mins = Math.floor((s % 3600) / 60)
  const secs = s % 60
  const mm = String(mins).padStart(2, '0')
  const ss = String(secs).padStart(2, '0')
  return hrs > 0 ? `${hrs}:${mm}:${ss}` : `${mm}:${ss}`
}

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
  const [searchMode, setSearchMode] = useState<'title' | 'content'>('title')
  const [contentMatches, setContentMatches] = useState<Map<string, { count: number; snippet: string }>>(new Map())
  const [searchingContent, setSearchingContent] = useState(false)
  const [showDocSearch, setShowDocSearch] = useState(false)
  const [docSearch, setDocSearch] = useState('')
  const [docMatchCount, setDocMatchCount] = useState(0)
  const [docMatchIdx, setDocMatchIdx] = useState(0)
  const [isEditing, setIsEditing] = useState(false)
  const [editDraft, setEditDraft] = useState('')
  const [editView, setEditView] = useState<'edit' | 'split'>('split')
  const [savingDoc, setSavingDoc] = useState(false)
  const [uploadingImg, setUploadingImg] = useState(false)
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null)
  const [showSidebarFilters, setShowSidebarFilters] = useState(true)
  const [statusFilter, setStatusFilter] = useState<'all' | 'unread' | 'read' | 'starred' | 'highlighted'>('all')
  const [starredIds, setStarredIds] = useState<string[]>([])
  const [timeByDoc, setTimeByDoc] = useState<Record<string, number>>({})
  const [sessionSeconds, setSessionSeconds] = useState(0)
  const [timerRunning, setTimerRunning] = useState(false)
  const editorTextareaRef = useRef<HTMLTextAreaElement>(null)
  const imageInputRef = useRef<HTMLInputElement>(null)
  const pendingInsertLineRef = useRef<number | null>(null)
  const [lengthFilter, setLengthFilter] = useState<'all' | 'quick' | 'deep'>('all')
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
        const rawStar = localStorage.getItem(STARRED_STORAGE_KEY)
        if (rawStar) {
          const parsedStar = JSON.parse(rawStar)
          if (Array.isArray(parsedStar)) setStarredIds(parsedStar.map(String))
        }
        const rawTime = localStorage.getItem(TIME_STORAGE_KEY)
        if (rawTime) {
          const parsedTime = JSON.parse(rawTime)
          if (parsedTime && typeof parsedTime === 'object') setTimeByDoc(parsedTime)
        }
      } catch {
        /* ignore */
      }
    }, 0)
    return () => window.clearTimeout(id)
  }, [])

  // Reading Stopwatch ticker (tracks session & total time per chapter)
  useEffect(() => {
    if (!timerRunning || !activeDoc) return
    const docId = activeDoc.doc.id
    const timer = window.setInterval(() => {
      setSessionSeconds((s) => s + 1)
      setTimeByDoc((prev) => {
        const next = { ...prev, [docId]: (prev[docId] ?? 0) + 1 }
        try {
          localStorage.setItem(TIME_STORAGE_KEY, JSON.stringify(next))
        } catch {
          /* ignore */
        }
        return next
      })
    }, 1000)
    return () => window.clearInterval(timer)
  }, [timerRunning, activeDoc])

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

  // Debounced full-text content search via /api/reading?q=...
  useEffect(() => {
    const q = search.trim()
    let active = true
    if (searchMode !== 'content' || q.length < 2) {
      const resetId = window.setTimeout(() => {
        if (!active) return
        setContentMatches(new Map())
        setSearchingContent(false)
      }, 0)
      return () => {
        active = false
        window.clearTimeout(resetId)
      }
    }
    const timer = window.setTimeout(() => {
      if (active) setSearchingContent(true)
      fetch(`/api/reading?q=${encodeURIComponent(q)}`)
        .then((r) => (r.ok ? r.json() : { matches: [] }))
        .then((d: { matches?: { id: string; count: number; snippet: string }[] }) => {
          if (!active) return
          const m = new Map<string, { count: number; snippet: string }>()
          for (const item of d.matches ?? []) {
            m.set(item.id, { count: item.count, snippet: item.snippet })
          }
          setContentMatches(m)
          setSearchingContent(false)
        })
        .catch(() => {
          if (active) setSearchingContent(false)
        })
    }, 250)
    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [search, searchMode])

  // Track in-chapter search match count
  useEffect(() => {
    const id = window.setTimeout(() => {
      if (!showDocSearch || docSearch.trim().length < 2) {
        setDocMatchCount(0)
        setDocMatchIdx(0)
        return
      }
      const els = articleRef.current?.querySelectorAll('[data-search-match="true"]')
      const count = els?.length ?? 0
      setDocMatchCount(count)
      setDocMatchIdx(0)
      if (els && els[0]) {
        els[0].scrollIntoView({ behavior: 'smooth', block: 'center' })
      }
    }, 60)
    return () => window.clearTimeout(id)
  }, [showDocSearch, docSearch, content])

  const jumpDocMatch = useCallback(
    (delta: 1 | -1) => {
      const els = articleRef.current?.querySelectorAll('[data-search-match="true"]')
      if (!els || els.length === 0) return
      const nextIdx = (docMatchIdx + delta + els.length) % els.length
      setDocMatchIdx(nextIdx)
      els[nextIdx]?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    },
    [docMatchIdx]
  )

  const hasUnsavedChanges = isEditing && editDraft !== content

  const uploadAndInsertImage = useCallback(
    async (file: File) => {
      if (!activeDoc) return
      setUploadingImg(true)
      setSaveFeedback(null)
      try {
        const fd = new FormData()
        fd.append('file', file)
        const res = await fetch('/api/reading/upload', { method: 'POST', body: fd })
        const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string }
        if (!res.ok || !data.url) {
          setSaveFeedback(data.error ?? 'Image upload failed')
          return
        }
        const alt = file.name.replace(/\.[^.]+$/, '') || 'diagram'
        const mdSnippet = `\n![${alt}](${data.url})\n`

        if (isEditing) {
          const ta = editorTextareaRef.current
          const start = ta?.selectionStart ?? editDraft.length
          const end = ta?.selectionEnd ?? editDraft.length
          setEditDraft((prev) => prev.slice(0, start) + mdSnippet + prev.slice(end))
          setSaveFeedback('Image inserted (save to persist)')
          window.setTimeout(() => setSaveFeedback(null), 2600)
        } else {
          const lines = content.replace(/\r\n/g, '\n').split('\n')
          const targetLine = pendingInsertLineRef.current
          const insertAt =
            targetLine !== null && targetLine >= 0 && targetLine < lines.length ? targetLine + 1 : lines.length
          lines.splice(insertAt, 0, '', `![${alt}](${data.url})`, '')
          const nextContent = lines.join('\n')

          const saveRes = await fetch('/api/reading', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: activeDoc.doc.id, content: nextContent }),
          })
          if (saveRes.ok) {
            setContent(nextContent)
            try {
              sessionStorage.setItem(`prepup_rd_${activeDoc.doc.id}`, nextContent)
            } catch {
              /* ignore */
            }
            setSaveFeedback('Image added & saved')
            window.setTimeout(() => setSaveFeedback(null), 2400)
          } else {
            setSaveFeedback('Failed to save image into chapter')
          }
        }
      } catch {
        setSaveFeedback('Image upload failed')
      } finally {
        pendingInsertLineRef.current = null
        setUploadingImg(false)
      }
    },
    [activeDoc, content, editDraft.length, isEditing]
  )

  const handleSaveDoc = useCallback(async () => {
    if (!activeDoc || savingDoc) return
    setSavingDoc(true)
    setSaveFeedback(null)
    try {
      const res = await fetch('/api/reading', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: activeDoc.doc.id, content: editDraft }),
      })
      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { error?: string }
        setSaveFeedback(err.error ?? 'Save failed')
        setSavingDoc(false)
        return
      }
      const data = (await res.json()) as { sizeBytes?: number }
      setContent(editDraft)
      try {
        sessionStorage.setItem(`prepup_rd_${activeDoc.doc.id}`, editDraft)
      } catch {
        /* ignore */
      }
      if (typeof data.sizeBytes === 'number') {
        const newSize = data.sizeBytes
        setPhases((prev) =>
          prev.map((ph) => ({
            ...ph,
            topics: ph.topics.map((tp) => ({
              ...tp,
              docs: tp.docs.map((d) => (d.id === activeDoc.doc.id ? { ...d, sizeBytes: newSize } : d)),
            })),
          }))
        )
      }
      setSaveFeedback('Saved')
      window.setTimeout(() => setSaveFeedback(null), 2200)
    } catch {
      setSaveFeedback('Save failed')
    } finally {
      setSavingDoc(false)
    }
  }, [activeDoc, editDraft, savingDoc])

  // Cmd/Ctrl + S shortcut in Editor Mode
  useEffect(() => {
    if (!isEditing) return
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
        e.preventDefault()
        void handleSaveDoc()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isEditing, handleSaveDoc])

  const openDocSafely = useCallback(
    (next: { phaseLabel: string; topicName: string; doc: DocMeta }) => {
      if (hasUnsavedChanges && !window.confirm('You have unsaved edits. Discard and switch chapter?')) {
        return false
      }
      setIsEditing(false)
      setSaveFeedback(null)
      setTimerRunning(false)
      setSessionSeconds(0)
      setActiveDoc(next)
      return true
    },
    [hasUnsavedChanges]
  )

  const readSet = useMemo(() => new Set(readIds), [readIds])
  const starredSet = useMemo(() => new Set(starredIds), [starredIds])

  const toggleStar = useCallback((docId: string) => {
    setStarredIds((prev) => {
      const next = prev.includes(docId) ? prev.filter((x) => x !== docId) : [...prev, docId]
      try {
        localStorage.setItem(STARRED_STORAGE_KEY, JSON.stringify(next))
      } catch {
        /* ignore */
      }
      return next
    })
  }, [])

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

  const highlightCountByDoc = useMemo(() => {
    const map = new Map<string, number>()
    for (const h of highlights) {
      map.set(h.docId, (map.get(h.docId) ?? 0) + 1)
    }
    return map
  }, [highlights])

  const currentPhase = useMemo(
    () => (selectedPhaseId === 'all' ? null : phases.find((p) => p.id === selectedPhaseId) ?? phases[0] ?? null),
    [phases, selectedPhaseId]
  )

  const filteredTopics = useMemo(() => {
    const sourceTopics: { phaseId: string; phaseLabel: string; name: string; docs: DocMeta[] }[] =
      selectedPhaseId === 'all'
        ? phases.flatMap((ph) =>
            ph.topics.map((tp) => ({
              phaseId: ph.id,
              phaseLabel: ph.label,
              name: tp.name,
              docs: tp.docs,
            }))
          )
        : currentPhase
          ? currentPhase.topics.map((tp) => ({
              phaseId: currentPhase.id,
              phaseLabel: currentPhase.label,
              name: tp.name,
              docs: tp.docs,
            }))
          : []

    const q = search.trim().toLowerCase()
    const isContentSearch = searchMode === 'content' && q.length >= 2
    return sourceTopics
      .map((tp) => {
        const tpMatches =
          !isContentSearch && q
            ? tp.name.toLowerCase().includes(q) || tp.phaseLabel.toLowerCase().includes(q)
            : false
        const docs = tp.docs.filter((d) => {
          if (isContentSearch) {
            if (!contentMatches.has(d.id)) return false
          } else if (q && !tpMatches) {
            const titleMatch = d.title.toLowerCase().includes(q) || d.fileName.toLowerCase().includes(q)
            if (!titleMatch) return false
          }
          if (statusFilter === 'read' && !readSet.has(d.id)) return false
          if (statusFilter === 'unread' && readSet.has(d.id)) return false
          if (statusFilter === 'starred' && !starredSet.has(d.id)) return false
          if (statusFilter === 'highlighted' && (highlightCountByDoc.get(d.id) ?? 0) === 0) return false
          if (lengthFilter === 'quick' && d.sizeBytes > 6500) return false
          if (lengthFilter === 'deep' && d.sizeBytes <= 6500) return false
          return true
        })
        return { ...tp, docs }
      })
      .filter((tp) => tp.docs.length > 0)
  }, [selectedPhaseId, phases, currentPhase, search, searchMode, contentMatches, statusFilter, lengthFilter, readSet, starredSet, highlightCountByDoc])

  const filteredDocCount = useMemo(
    () => filteredTopics.reduce((sum, tp) => sum + tp.docs.length, 0),
    [filteredTopics]
  )

  const hasActiveFilters =
    Boolean(search.trim()) || statusFilter !== 'all' || lengthFilter !== 'all'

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
    if (!openDocSafely({ phaseLabel: item.phaseLabel, topicName: item.topicName, doc: item.doc })) return
    setSelectedPhaseId(item.phaseId)
    setExpandedTopics((prev) => ({ ...prev, [`${item.phaseId}::${item.topicName}`]: true }))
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

          <div className="flex items-center gap-1.5">
            <Button
              size="sm"
              variant="outline"
              className="hidden lg:inline-flex h-8 text-xs gap-1.5"
              onClick={() => setFocusMode((v) => !v)}
              title={focusMode ? 'Open sidebar' : 'Hide sidebar'}
            >
              {focusMode ? (
                <>
                  <PanelLeftOpen className="h-3.5 w-3.5 text-emerald-500" />
                  Show Sidebar
                </>
              ) : (
                <>
                  <PanelLeftClose className="h-3.5 w-3.5" />
                  Hide Sidebar
                </>
              )}
            </Button>

            <Button
              size="sm"
              variant="outline"
              className="lg:hidden h-8 text-xs gap-1.5"
              onClick={() => setShowSidebarMobile((v) => !v)}
            >
              {showSidebarMobile ? (
                <>
                  <PanelLeftClose className="h-3.5 w-3.5" />
                  Hide Sidebar
                </>
              ) : (
                <>
                  <PanelLeftOpen className="h-3.5 w-3.5 text-emerald-500" />
                  Show Sidebar
                </>
              )}
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <Button
            size="sm"
            variant={selectedPhaseId === 'all' ? 'default' : 'outline'}
            onClick={() => setSelectedPhaseId('all')}
            className="h-8 text-xs gap-1.5"
          >
            <span>All Phases</span>
            <span className="font-mono opacity-75">
              ({readIds.length}/{flatDocs.length})
            </span>
          </Button>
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
          {/* Collapsible Filter Header */}
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setShowSidebarFilters((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-md border border-border/70 bg-muted/40 hover:bg-muted px-2.5 py-1 text-xs font-medium transition-colors"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-emerald-500" />
              <span>Filters</span>
              {hasActiveFilters && (
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              )}
              <ChevronDown
                className={`h-3.5 w-3.5 text-muted-foreground transition-transform ${
                  showSidebarFilters ? 'rotate-180' : ''
                }`}
              />
            </button>
            <div className="flex items-center gap-1.5">
              <span className="font-mono text-[10px] text-muted-foreground">
                {filteredDocCount} shown
              </span>
              <button
                type="button"
                onClick={() => {
                  setFocusMode(true)
                  setShowSidebarMobile(false)
                }}
                title="Close sidebar"
                className="rounded p-1 text-muted-foreground hover:text-foreground hover:bg-muted"
              >
                <PanelLeftClose className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {showSidebarFilters && (
            <div className="space-y-2.5 pt-0.5">
              <div className="space-y-1.5">
                <div className="relative">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                  <Input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder={
                      searchMode === 'content'
                        ? 'Search inside chapter notes (2+ chars)...'
                        : selectedPhaseId === 'all'
                          ? 'Search all 280+ chapters...'
                          : 'Filter chapters or topics...'
                    }
                    className="h-8 pl-8 pr-14 text-xs"
                  />
                  {searchingContent && (
                    <Loader2 className="absolute right-7 top-1/2 -translate-y-1/2 h-3.5 w-3.5 animate-spin text-emerald-500" />
                  )}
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

                <div className="flex items-center justify-between gap-1 text-[10px]">
                  <span className="text-muted-foreground">Search in:</span>
                  <div className="inline-flex rounded-md border overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setSearchMode('title')}
                      className={`px-2 py-0.5 font-medium ${
                        searchMode === 'title' ? 'bg-emerald-600 text-white' : 'bg-muted/40 text-muted-foreground hover:bg-muted'
                      }`}
                    >
                      Title
                    </button>
                    <button
                      type="button"
                      onClick={() => setSearchMode('content')}
                      className={`px-2 py-0.5 font-medium ${
                        searchMode === 'content' ? 'bg-emerald-600 text-white' : 'bg-muted/40 text-muted-foreground hover:bg-muted'
                      }`}
                    >
                      Full Content
                    </button>
                  </div>
                </div>
              </div>

              {/* Status & Length Filters */}
              <div className="space-y-1.5">
                <div className="grid grid-cols-5 gap-1">
                  {(
                    [
                      { id: 'all', label: 'All' },
                      { id: 'unread', label: 'Unread' },
                      { id: 'read', label: 'Read' },
                      { id: 'starred', label: `★ ${starredIds.length}` },
                      { id: 'highlighted', label: `HL ${highlightCountByDoc.size}` },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setStatusFilter(f.id)}
                      className={`rounded-md px-1 py-1 text-[10.5px] font-medium transition-colors border truncate ${
                        statusFilter === f.id
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-muted/40 text-muted-foreground border-border/60 hover:bg-muted'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center justify-between gap-1.5 text-[11px]">
                  <div className="flex items-center gap-1">
                    {(
                      [
                        { id: 'all', label: 'Any size' },
                        { id: 'quick', label: 'Quick' },
                        { id: 'deep', label: 'Deep' },
                      ] as const
                    ).map((lf) => (
                      <button
                        key={lf.id}
                        type="button"
                        onClick={() => setLengthFilter(lf.id)}
                        className={`rounded px-1.5 py-0.5 text-[10px] font-medium transition-colors ${
                          lengthFilter === lf.id
                            ? 'bg-foreground text-background'
                            : 'bg-muted/50 text-muted-foreground hover:bg-muted'
                        }`}
                      >
                        {lf.label}
                      </button>
                    ))}
                  </div>
                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearch('')
                        setStatusFilter('all')
                        setLengthFilter('all')
                      }}
                      className="text-[10px] text-emerald-600 dark:text-emerald-400 hover:underline"
                    >
                      Reset
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          <div className="space-y-1">
            {filteredTopics.length === 0 ? (
              <div className="rounded-lg border border-dashed p-4 text-center space-y-2">
                <p className="text-xs text-muted-foreground">No chapters match your filters.</p>
                {hasActiveFilters && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-7 text-xs"
                    onClick={() => {
                      setSearch('')
                      setStatusFilter('all')
                      setLengthFilter('all')
                    }}
                  >
                    Reset filters
                  </Button>
                )}
              </div>
            ) : (
              filteredTopics.map((tp) => {
                const key = `${tp.phaseId}::${tp.name}`
                const isOpen = Boolean(expandedTopics[key] || hasActiveFilters)
                const doneInTopic = tp.docs.filter((d) => readSet.has(d.id)).length
                return (
                  <div key={key} className="rounded-lg border border-border/60 overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setExpandedTopics((prev) => ({ ...prev, [key]: !isOpen }))}
                      className="w-full flex items-center justify-between gap-2 px-2.5 py-2 text-xs font-semibold bg-muted/30 hover:bg-muted/60 text-left"
                    >
                      <span className="flex items-center gap-1.5 min-w-0">
                        <FolderOpen className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                        <span className="truncate">
                          {selectedPhaseId === 'all' ? `${tp.phaseLabel.split(':')[0]} · ${tp.name}` : tp.name}
                        </span>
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
                          const isStarred = starredSet.has(d.id)
                          const hlCount = highlightCountByDoc.get(d.id) ?? 0
                          const cMatch = searchMode === 'content' ? contentMatches.get(d.id) : undefined
                          return (
                            <div
                              key={d.id}
                              className={`group flex items-start gap-1 px-2.5 py-2 transition-colors ${
                                isActive
                                  ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-semibold'
                                  : 'hover:bg-muted/50'
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() => {
                                  if (
                                    !openDocSafely({
                                      phaseLabel: tp.phaseLabel,
                                      topicName: tp.name,
                                      doc: d,
                                    })
                                  ) {
                                    return
                                  }
                                  if (searchMode === 'content' && search.trim().length >= 2) {
                                    setShowDocSearch(true)
                                    setDocSearch(search.trim())
                                  }
                                  setShowSidebarMobile(false)
                                  window.scrollTo({ top: 0, behavior: 'smooth' })
                                }}
                                className="flex-1 min-w-0 flex flex-col gap-0.5 text-xs text-left"
                              >
                                <div className="w-full flex items-center justify-between gap-2">
                                  <span className="flex items-center gap-2 min-w-0">
                                    {isRead ? (
                                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                                    ) : (
                                      <Circle className="h-3.5 w-3.5 text-muted-foreground/60 shrink-0" />
                                    )}
                                    <span className="truncate">{d.title}</span>
                                  </span>
                                  <span className="flex items-center gap-1 shrink-0">
                                    {cMatch && (
                                      <span className="rounded bg-sky-500/15 px-1.5 py-0.5 text-[10px] font-mono text-sky-600 dark:text-sky-400">
                                        {cMatch.count}x
                                      </span>
                                    )}
                                    {hlCount > 0 && (
                                      <span className="inline-flex items-center gap-0.5 rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-mono text-amber-600 dark:text-amber-400">
                                        <Highlighter className="h-2.5 w-2.5" />
                                        {hlCount}
                                      </span>
                                    )}
                                  </span>
                                </div>
                                {cMatch?.snippet && (
                                  <span className="pl-5.5 text-[10px] font-normal text-muted-foreground line-clamp-1">
                                    {cMatch.snippet}
                                  </span>
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => toggleStar(d.id)}
                                title={isStarred ? 'Remove star' : 'Star chapter'}
                                className={`mt-0.5 shrink-0 p-0.5 rounded transition-opacity ${
                                  isStarred
                                    ? 'opacity-100 text-amber-400'
                                    : 'opacity-0 group-hover:opacity-100 focus:opacity-100 text-muted-foreground hover:text-amber-400'
                                }`}
                              >
                                <Star className={`h-3.5 w-3.5 ${isStarred ? 'fill-amber-400' : ''}`} />
                              </button>
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </div>
                )
              })
            )}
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
                    {(timeByDoc[activeDoc.doc.id] ?? 0) > 0 && (
                      <span className="inline-flex items-center gap-1 font-mono text-[10.5px] text-sky-600 dark:text-sky-400">
                        · Studied {formatStopwatch(timeByDoc[activeDoc.doc.id] ?? 0)}
                      </span>
                    )}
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
                    variant={isEditing ? 'default' : 'outline'}
                    onClick={() => {
                      if (isEditing) {
                        if (hasUnsavedChanges && !window.confirm('Discard unsaved edits?')) return
                        setIsEditing(false)
                        setSaveFeedback(null)
                      } else {
                        setEditDraft(content)
                        setIsEditing(true)
                        setSaveFeedback(null)
                      }
                    }}
                    className={`h-7 text-xs gap-1 ${isEditing ? 'bg-sky-600 hover:bg-sky-700 text-white' : ''}`}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    {isEditing ? 'Exit Edit' : 'Edit'}
                  </Button>

                  <Button
                    size="sm"
                    variant={showDocSearch ? 'default' : 'outline'}
                    onClick={() => setShowDocSearch((v) => !v)}
                    className="h-7 text-xs gap-1"
                  >
                    <Search className="h-3.5 w-3.5" />
                    Find
                  </Button>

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

                  {/* Reading Stopwatch */}
                  <div
                    className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 h-7 text-xs ${
                      timerRunning
                        ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                        : 'bg-muted/30 text-muted-foreground'
                    }`}
                    title="Reading Stopwatch (tracks how long you read this chapter)"
                  >
                    <Timer className="h-3.5 w-3.5 shrink-0" />
                    <span className="font-mono text-[11px] font-semibold tabular-nums">
                      {formatStopwatch(sessionSeconds)}
                    </span>
                    <button
                      type="button"
                      onClick={() => setTimerRunning((v) => !v)}
                      title={timerRunning ? 'Pause stopwatch' : 'Start stopwatch'}
                      className="rounded p-0.5 hover:bg-muted text-foreground"
                    >
                      {timerRunning ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                    </button>
                    {sessionSeconds > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setTimerRunning(false)
                          setSessionSeconds(0)
                        }}
                        title="Reset session stopwatch"
                        className="rounded p-0.5 hover:bg-muted text-muted-foreground hover:text-foreground"
                      >
                        <RotateCcw className="h-3 w-3" />
                      </button>
                    )}
                  </div>

                  <Button
                    size="sm"
                    variant={starredSet.has(activeDoc.doc.id) ? 'default' : 'outline'}
                    onClick={() => toggleStar(activeDoc.doc.id)}
                    title={starredSet.has(activeDoc.doc.id) ? 'Unstar chapter' : 'Star chapter'}
                    className={`h-7 text-xs gap-1 ${
                      starredSet.has(activeDoc.doc.id)
                        ? 'bg-amber-500 hover:bg-amber-600 text-white border-amber-500'
                        : ''
                    }`}
                  >
                    <Star
                      className={`h-3.5 w-3.5 ${starredSet.has(activeDoc.doc.id) ? 'fill-white' : 'text-amber-500'}`}
                    />
                    {starredSet.has(activeDoc.doc.id) ? 'Starred' : 'Star'}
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

              {/* In-Chapter Search Bar */}
              {showDocSearch && (
                <div className="flex flex-wrap items-center gap-2 rounded-lg border bg-muted/30 px-3 py-2">
                  <div className="relative flex-1 min-w-[180px]">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                    <Input
                      value={docSearch}
                      onChange={(e) => setDocSearch(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault()
                          jumpDocMatch(e.shiftKey ? -1 : 1)
                        }
                      }}
                      placeholder="Find in this chapter..."
                      className="h-7 pl-8 pr-7 text-xs"
                      autoFocus
                    />
                    {docSearch && (
                      <button
                        type="button"
                        onClick={() => setDocSearch('')}
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                  <span className="text-[11px] font-mono text-muted-foreground">
                    {docMatchCount > 0 ? `${docMatchIdx + 1} / ${docMatchCount}` : docSearch.trim().length >= 2 ? '0 matches' : 'Type 2+ chars'}
                  </span>
                  <div className="flex items-center gap-1">
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={docMatchCount === 0}
                      onClick={() => jumpDocMatch(-1)}
                      className="h-7 w-7 p-0"
                      title="Previous match"
                    >
                      <ChevronUp className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={docMatchCount === 0}
                      onClick={() => jumpDocMatch(1)}
                      className="h-7 w-7 p-0"
                      title="Next match"
                    >
                      <ChevronDown className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        setShowDocSearch(false)
                        setDocSearch('')
                      }}
                      className="h-7 px-2 text-xs"
                    >
                      Close
                    </Button>
                  </div>
                </div>
              )}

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

              {/* Document Body / Editor Mode */}
              {loadingDoc ? (
                <div className="py-12 flex items-center justify-center gap-2 text-sm text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Loading chapter…
                </div>
              ) : isEditing ? (
                <div className="space-y-3">
                  {/* Editor Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-muted/30 px-3 py-2">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-semibold text-foreground">Markdown Editor</span>
                      {hasUnsavedChanges ? (
                        <Badge variant="outline" className="text-[10px] border-amber-500/40 text-amber-600 dark:text-amber-400">
                          Unsaved changes
                        </Badge>
                      ) : (
                        <span className="text-[11px] text-muted-foreground">All changes saved</span>
                      )}
                      {saveFeedback && (
                        <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                          {saveFeedback}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={uploadingImg}
                        onClick={() => {
                          pendingInsertLineRef.current = null
                          imageInputRef.current?.click()
                        }}
                        className="h-7 text-xs gap-1"
                        title="Upload image at cursor (or paste/drop in editor)"
                      >
                        {uploadingImg ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <ImagePlus className="h-3.5 w-3.5 text-emerald-500" />
                        )}
                        Image
                      </Button>

                      <div className="inline-flex rounded-md border overflow-hidden">
                        <button
                          type="button"
                          onClick={() => setEditView('edit')}
                          className={`px-2 py-1 text-[11px] font-medium ${
                            editView === 'edit' ? 'bg-muted text-foreground' : 'text-muted-foreground hover:bg-muted/40'
                          }`}
                        >
                          Edit Only
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditView('split')}
                          className={`inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium ${
                            editView === 'split' ? 'bg-muted text-foreground' : 'text-muted-foreground hover:bg-muted/40'
                          }`}
                        >
                          <Columns2 className="h-3 w-3" />
                          Split Preview
                        </button>
                      </div>

                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          if (hasUnsavedChanges && !window.confirm('Discard unsaved edits?')) return
                          setIsEditing(false)
                          setSaveFeedback(null)
                        }}
                        className="h-7 text-xs"
                      >
                        Cancel
                      </Button>
                      <Button
                        size="sm"
                        disabled={savingDoc || !hasUnsavedChanges}
                        onClick={() => void handleSaveDoc()}
                        className="h-7 text-xs gap-1 bg-emerald-600 hover:bg-emerald-700 text-white"
                      >
                        {savingDoc ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                        {savingDoc ? 'Saving…' : 'Save (⌘S)'}
                      </Button>
                    </div>
                  </div>

                  {/* Editor + Optional Live Preview */}
                  <div className={editView === 'split' ? 'grid lg:grid-cols-2 gap-4 items-start' : ''}>
                    <textarea
                      ref={editorTextareaRef}
                      value={editDraft}
                      onChange={(e) => setEditDraft(e.target.value)}
                      onPaste={(e) => {
                        const items = Array.from(e.clipboardData?.items ?? [])
                        const imgItem = items.find((it) => it.type.startsWith('image/'))
                        const file = imgItem?.getAsFile()
                        if (file) {
                          e.preventDefault()
                          void uploadAndInsertImage(file)
                          return
                        }
                        const html = e.clipboardData?.getData('text/html') ?? ''
                        const plain = e.clipboardData?.getData('text/plain') ?? ''
                        let converted = ''
                        if (html && /<(h[1-4]|table|pre|ul|ol|strong|b|img|code|blockquote)\b/i.test(html)) {
                          converted = htmlToMarkdown(html)
                        } else if (plain) {
                          converted = plain
                        }
                        if (converted && /https?:\/\/images\.openai\.com\//i.test(converted)) {
                          converted = converted.replace(
                            /(!?)\[([^\]]+)\]\((https?:\/\/images\.openai\.com\/[^)]+)\)/gi,
                            (_m, bang: string, alt: string, url: string) =>
                              bang ? _m : `\n\n![${alt}](${url})\n\n`
                          )
                        }
                        if (converted && (html || converted !== plain)) {
                          e.preventDefault()
                          const ta = editorTextareaRef.current
                          const start = ta?.selectionStart ?? editDraft.length
                          const end = ta?.selectionEnd ?? editDraft.length
                          setEditDraft((prev) => prev.slice(0, start) + converted + prev.slice(end))
                          setSaveFeedback('Formatted Markdown pasted')
                          window.setTimeout(() => setSaveFeedback(null), 2200)
                        }
                      }}
                      onDragOver={(e) => {
                        if (e.dataTransfer?.types.includes('Files')) e.preventDefault()
                      }}
                      onDrop={(e) => {
                        const file = Array.from(e.dataTransfer?.files ?? []).find((f) => f.type.startsWith('image/'))
                        if (file) {
                          e.preventDefault()
                          void uploadAndInsertImage(file)
                        }
                      }}
                      spellCheck={false}
                      className="w-full min-h-[65vh] rounded-xl border bg-background p-3.5 font-mono text-xs sm:text-[13px] leading-relaxed focus:outline-none focus:ring-2 focus:ring-emerald-500/40 resize-y"
                      placeholder="Write or edit Markdown content here... (Paste or drop images directly)"
                    />
                    {editView === 'split' && (
                      <div className="rounded-xl border bg-background/60 p-4 max-h-[65vh] overflow-y-auto">
                        <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-3 pb-1.5 border-b">
                          Live Preview
                        </div>
                        <MarkdownReader
                          content={editDraft}
                          fontSize={fontSize}
                          highlights={docHighlights}
                        />
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div
                  ref={articleRef}
                  onMouseUp={handleSelectionCheck}
                  onKeyUp={handleSelectionCheck}
                  className="max-w-4xl"
                >
                  <MarkdownReader
                    content={content}
                    fontSize={fontSize}
                    highlights={docHighlights}
                    searchQuery={showDocSearch ? docSearch : ''}
                    onInsertImageAfterLine={(endLine) => {
                      pendingInsertLineRef.current = endLine
                      imageInputRef.current?.click()
                    }}
                  />
                  {uploadingImg && (
                    <div className="mt-2 inline-flex items-center gap-1.5 rounded-md border bg-muted/40 px-2.5 py-1 text-xs text-muted-foreground">
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-emerald-500" />
                      Uploading image…
                    </div>
                  )}
                  {!isEditing && saveFeedback && (
                    <div className="mt-2 inline-flex items-center gap-1.5 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs text-emerald-600 dark:text-emerald-400">
                      {saveFeedback}
                    </div>
                  )}
                </div>
              )}

              {/* Hidden File Input for Local Image Uploads */}
              <input
                ref={imageInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  e.target.value = ''
                  if (file) void uploadAndInsertImage(file)
                }}
              />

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
