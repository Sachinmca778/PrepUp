'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  LayoutDashboard,
  FolderOpen,
  BookOpen,
  Zap,
  Layers,
  Gamepad2,
  BarChart3,
  StickyNote,
  Settings,
  BrainCircuit,
  Flame,
  Sparkles,
  ListChecks,
  Database,
  LogOut,
  ChevronDown,
  CalendarDays,
  UserRound,
  Code2,
  Users,
  Filter,
  Clock,
  Sun,
  Moon,
  Plus,
  EyeOff,
  Eye,
  Terminal,
  Cpu,
  BookOpenText,
} from 'lucide-react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useToast } from '@/hooks/use-toast'
import AuthScreen from '@/components/prep/AuthScreen'
import Dashboard from '@/components/prep/Dashboard'
import TopicsManager from '@/components/prep/TopicsManager'
import QuestionBank from '@/components/prep/QuestionBank'
import SmartStudy from '@/components/prep/SmartStudy'
import Flashcards from '@/components/prep/Flashcards'
import GamesHub from '@/components/prep/GamesHub'
import McqTest from '@/components/prep/McqTest'
import SqlPlayground from '@/components/prep/SqlPlayground'
import MongoPlayground from '@/components/prep/MongoPlayground'
import RedisPlayground from '@/components/prep/RedisPlayground'
import ReadingHub from '@/components/prep/ReadingHub'
import Insights from '@/components/prep/Insights'
import NotesPanel from '@/components/prep/NotesPanel'
import SettingsPanel from '@/components/prep/SettingsPanel'
import PlannerTab from '@/components/prep/PlannerTab'
import ProfileTab from '@/components/prep/ProfileTab'
import CodeLab from '@/components/prep/CodeLab'
import FriendsTab from '@/components/prep/FriendsTab'
import StudyTracker from '@/components/prep/StudyTracker'
import StudyStopwatch from '@/components/prep/StudyStopwatch'
import ExternalStudyControls from '@/components/prep/ExternalStudyControls'
import MyTopicsDialog from '@/components/prep/MyTopicsDialog'
import { LangProvider, useLang } from '@/components/prep/lang'
import { StealthProvider, useStealth } from '@/components/prep/stealth'
import BottomNav from '@/components/prep/BottomNav'
import { Languages } from 'lucide-react'
import type { Question, Topic, Stats, Note, HighlightNote, AuthUser } from '@/components/prep/types'

const VALID_TABS = [
  'dashboard',
  'planner',
  'topics',
  'questions',
  'reading',
  'study',
  'cards',
  'mcq',
  'sql',
  'mongo',
  'redis',
  'code',
  'games',
  'friends',
  'insights',
  'notes',
  'profile',
  'settings',
] as const

function fmtHeaderTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const rem = s % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`
}

function getInitialTab(): string {
  if (typeof window === 'undefined') return 'dashboard'
  const params = new URLSearchParams(window.location.search)
  const tabParam = params.get('tab')
  if (tabParam && (VALID_TABS as readonly string[]).includes(tabParam)) {
    return tabParam
  }
  const saved = localStorage.getItem('prepup_active_tab')
  if (saved && (VALID_TABS as readonly string[]).includes(saved)) {
    return saved
  }
  return 'dashboard'
}

function HomeInner({ user, onLogout }: { user: AuthUser; onLogout: () => void }) {
  const { stealth, toggleStealth, toggleBossMode } = useStealth()
  const [activeTab, setActiveTab] = useState<string>(getInitialTab)
  const [topics, setTopics] = useState<Topic[]>(() => {
    if (typeof window === 'undefined') return []
    try {
      const raw = sessionStorage.getItem(`prepup_cached_topics_${user.id}`)
      const parsed = raw ? JSON.parse(raw) : null
      return Array.isArray(parsed) ? parsed : []
    } catch {
      return []
    }
  })
  const [questions, setQuestions] = useState<Question[]>([])
  const [stats, setStats] = useState<Stats | null>(() => {
    if (typeof window === 'undefined') return null
    try {
      const raw = sessionStorage.getItem(`prepup_cached_stats_${user.id}`)
      return raw ? (JSON.parse(raw) as Stats) : null
    } catch {
      return null
    }
  })
  const [notes, setNotes] = useState<Note[]>([])
  const [highlights, setHighlights] = useState<HighlightNote[]>([])
  const [loadingQuestions, setLoadingQuestions] = useState(true)
  const [loadingTopics, setLoadingTopics] = useState(() => topics.length === 0)
  const [loadingNotes, setLoadingNotes] = useState(true)
  const [topicFilter, setTopicFilter] = useState(() => {
    if (typeof window === 'undefined') return 'all'
    const params = new URLSearchParams(window.location.search)
    return params.get('topic') || 'all'
  })
  const [jumpSearch, setJumpSearch] = useState('')
  const [studyDrill, setStudyDrill] = useState(false)
  const [mcqTopic, setMcqTopic] = useState('all')
  const [codeLabTarget, setCodeLabTarget] = useState<{ tag?: string; slug?: string }>({})
  const [trackDialogOpen, setTrackDialogOpen] = useState(false)
  const [logStudyOpen, setLogStudyOpen] = useState(false)
  const [pendingStudySec, setPendingStudySec] = useState(0)
  const [flushedStudyDelta, setFlushedStudyDelta] = useState(0)
  const [myTopicIds, setMyTopicIds] = useState<number[] | null>(() => {
    if (typeof window === 'undefined') return null
    try {
      const raw = localStorage.getItem(`prepup_my_topics_${user.id}`)
      if (!raw) return null
      const parsed = JSON.parse(raw)
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : null
    } catch {
      return null
    }
  })
  const [archivedTopicIds, setArchivedTopicIds] = useState<number[]>(() => {
    if (typeof window === 'undefined') return []
    try {
      const raw = localStorage.getItem(`prepup_archived_topics_${user.id}`)
      const parsed = raw ? JSON.parse(raw) : []
      return Array.isArray(parsed) ? parsed.map(Number).filter((n) => Number.isInteger(n) && n > 0) : []
    } catch {
      return []
    }
  })
  const [archivedQuestionIds, setArchivedQuestionIds] = useState<number[]>(() => {
    if (typeof window === 'undefined') return []
    try {
      const raw = localStorage.getItem(`prepup_archived_questions_${user.id}`)
      const parsed = raw ? JSON.parse(raw) : []
      return Array.isArray(parsed) ? parsed.map(Number).filter((n) => Number.isInteger(n) && n > 0) : []
    } catch {
      return []
    }
  })
  const [allowedModules, setAllowedModules] = useState<string[] | null>(() => {
    if (user.isAdmin || typeof window === 'undefined') return null
    try {
      const raw = localStorage.getItem(`prepup_allowed_modules_${user.id}`)
      if (!raw) return null
      const parsed = JSON.parse(raw)
      return Array.isArray(parsed) ? parsed.map(String) : null
    } catch {
      return null
    }
  })
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof document !== 'undefined' && document.documentElement.classList.contains('dark')) {
      return 'dark'
    }
    return 'light'
  })
  const { lang, setLang } = useLang()
  const { toast } = useToast()

  const canAccessModule = useCallback(
    (modKey: string) => {
      if (user.isAdmin || allowedModules === null || modKey === 'settings') return true
      return allowedModules.includes(modKey)
    },
    [user.isAdmin, allowedModules]
  )

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    document.documentElement.classList.toggle('dark', next === 'dark')
    try {
      localStorage.setItem('prepup_theme', next)
    } catch {
      /* ignore */
    }
    window.dispatchEvent(new Event('preppup-theme-changed'))
  }

  const archivedTopicSet = useMemo(() => new Set(archivedTopicIds), [archivedTopicIds])
  const archivedQuestionSet = useMemo(() => new Set(archivedQuestionIds), [archivedQuestionIds])

  const visibleTopics = useMemo(() => {
    const active = topics.filter((t) => !archivedTopicSet.has(t.id))
    if (!myTopicIds || myTopicIds.length === 0) return active
    const set = new Set(myTopicIds)
    const filtered = active.filter((t) => set.has(t.id))
    return filtered.length > 0 ? filtered : active
  }, [topics, myTopicIds, archivedTopicSet])

  const archivedTopics = useMemo(
    () => topics.filter((t) => archivedTopicSet.has(t.id)),
    [topics, archivedTopicSet]
  )

  const visibleQuestions = useMemo(() => {
    const mySet = myTopicIds && myTopicIds.length > 0 ? new Set(myTopicIds) : null
    return questions.filter(
      (q) =>
        !archivedTopicSet.has(q.topic.id) &&
        !archivedQuestionSet.has(q.id) &&
        (!mySet || mySet.has(q.topic.id))
    )
  }, [questions, myTopicIds, archivedTopicSet, archivedQuestionSet])

  const archivedQuestions = useMemo(
    () => questions.filter((q) => archivedQuestionSet.has(q.id)),
    [questions, archivedQuestionSet]
  )

  const toggleArchiveTopic = useCallback(
    async (topicId: number) => {
      const isArchiving = !archivedTopicSet.has(topicId)
      const next = isArchiving
        ? [...archivedTopicIds, topicId]
        : archivedTopicIds.filter((id) => id !== topicId)
      setArchivedTopicIds(next)
      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem(`prepup_archived_topics_${user.id}`, JSON.stringify(next))
        } catch {
          /* ignore */
        }
      }
      if (isArchiving && topicFilter === String(topicId)) {
        setTopicFilter('all')
      }
      toast({
        title: isArchiving ? 'Topic archived' : 'Topic unarchived',
        description: isArchiving
          ? 'Moved to the Archived section for later study.'
          : 'Topic restored to active study.',
      })
      try {
        await fetch('/api/settings', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ archivedTopicIds: next }),
        })
      } catch {
        /* silent */
      }
    },
    [archivedTopicIds, archivedTopicSet, user.id, topicFilter, toast]
  )

  const toggleArchiveQuestion = useCallback(
    async (questionId: number) => {
      const isArchiving = !archivedQuestionSet.has(questionId)
      const next = isArchiving
        ? [...archivedQuestionIds, questionId]
        : archivedQuestionIds.filter((id) => id !== questionId)
      setArchivedQuestionIds(next)
      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem(`prepup_archived_questions_${user.id}`, JSON.stringify(next))
        } catch {
          /* ignore */
        }
      }
      toast({
        title: isArchiving ? 'Question archived' : 'Question unarchived',
        description: isArchiving
          ? 'Open the Archived filter anytime to unarchive.'
          : 'Question restored to your active list.',
      })
      try {
        await fetch('/api/settings', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ archivedQuestionIds: next }),
        })
      } catch {
        /* silent */
      }
    },
    [archivedQuestionIds, archivedQuestionSet, user.id, toast]
  )

  const handleMyTopicsSaved = useCallback(
    (nextIds: number[] | null) => {
      setMyTopicIds(nextIds)
      if (typeof window !== 'undefined') {
        try {
          if (nextIds === null) localStorage.removeItem(`prepup_my_topics_${user.id}`)
          else localStorage.setItem(`prepup_my_topics_${user.id}`, JSON.stringify(nextIds))
        } catch {
          /* ignore */
        }
      }
      if (nextIds && topicFilter !== 'all' && !nextIds.includes(Number(topicFilter))) {
        setTopicFilter('all')
      }
      if (nextIds && mcqTopic !== 'all' && !nextIds.includes(Number(mcqTopic))) {
        setMcqTopic('all')
      }
      loadStats()
      loadTopics()
      window.dispatchEvent(new Event('preppup-refresh'))
    },
    [user.id, topicFilter, mcqTopic] // eslint-disable-line react-hooks/exhaustive-deps
  )

  // Keep URL query & localStorage in sync with activeTab so page refresh stays on the same tab
  useEffect(() => {
    if (typeof window === 'undefined') return
    localStorage.setItem('prepup_active_tab', activeTab)
    const url = new URL(window.location.href)
    if (url.searchParams.get('tab') !== activeTab) {
      url.searchParams.set('tab', activeTab)
      window.history.replaceState(null, '', url.toString())
    }
  }, [activeTab])

  // Support browser back/forward buttons
  useEffect(() => {
    const onPopState = () => {
      const params = new URLSearchParams(window.location.search)
      const tabParam = params.get('tab')
      if (tabParam && (VALID_TABS as readonly string[]).includes(tabParam)) {
        setActiveTab(tabParam)
      }
      const topicParam = params.get('topic')
      if (topicParam) setTopicFilter(topicParam)
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  // Sync topicFilter in URL if on questions tab
  useEffect(() => {
    if (typeof window === 'undefined') return
    const url = new URL(window.location.href)
    if (activeTab === 'questions' && topicFilter && topicFilter !== 'all') {
      url.searchParams.set('topic', topicFilter)
    } else {
      url.searchParams.delete('topic')
    }
    window.history.replaceState(null, '', url.toString())
  }, [activeTab, topicFilter])

  const loadTopics = useCallback(async () => {
    try {
      const res = await fetch('/api/topics')
      if (!res.ok) throw new Error()
      const data = await res.json()
      setTopics(data)
      if (typeof window !== 'undefined') {
        try {
          sessionStorage.setItem(`prepup_cached_topics_${user.id}`, JSON.stringify(data))
        } catch {
          /* ignore */
        }
      }
    } catch {
      /* silent */
    } finally {
      setLoadingTopics(false)
    }
  }, [user.id])

  const loadQuestions = useCallback(async () => {
    // The question bank is 1000+ cards (~3.8 MB JSON).
    // Progressive streaming: As soon as the 1st chunk arrives (in ~200ms),
    // we show questions immediately without making the user wait for all 1,238!
    const CHUNK = 250
    const attempts = 2

    // Check fast session cache first for 0ms initial display
    if (typeof window !== 'undefined') {
      try {
        const cached = sessionStorage.getItem('prepup_cached_questions')
        if (cached) {
          const parsed = JSON.parse(cached)
          if (Array.isArray(parsed) && parsed.length > 0) {
            setQuestions(parsed)
            setLoadingQuestions(false)
          }
        }
      } catch {
        /* silent */
      }
    }

    try {
      let after = 0
      let fullList: Question[] = []

      for (;;) {
        let data: { questions?: Question[] } | Question[] | null = null
        for (let i = 0; i < attempts; i++) {
          try {
            const res = await fetch(`/api/questions?after=${after}&limit=${CHUNK}`)
            if (!res.ok) throw new Error()
            data = await res.json()
            break
          } catch {
            if (i < attempts - 1) await new Promise((r) => setTimeout(r, 1200))
          }
        }
        if (!data) {
          if (fullList.length === 0) {
            toast({ title: 'Failed to load questions', variant: 'destructive' })
          }
          return
        }

        const chunk: Question[] = Array.isArray(data) ? data : (data.questions ?? [])
        if (after === 0) {
          fullList = chunk
          setQuestions(chunk)
          // DISPLAY IMMEDIATELY — user sees page 1 instantly!
          setLoadingQuestions(false)
        } else {
          fullList = [...fullList, ...chunk]
          setQuestions((prev) => {
            const existingIds = new Set(prev.map((q) => q.id))
            const newItems = chunk.filter((q) => !existingIds.has(q.id))
            return [...prev, ...newItems]
          })
        }

        if (chunk.length < CHUNK) return
        after = chunk[chunk.length - 1]?.id ?? 0
      }

      // Update session cache
      if (typeof window !== 'undefined' && fullList.length > 0) {
        try {
          sessionStorage.setItem('prepup_cached_questions', JSON.stringify(fullList))
        } catch {
          /* ignore quota */
        }
      }
    } finally {
      setLoadingQuestions(false)
    }
  }, [toast])

  const loadStats = useCallback(async () => {
    try {
      const res = await fetch('/api/stats')
      if (!res.ok) throw new Error()
      const data = await res.json()
      setStats(data)
      setFlushedStudyDelta(0)
      if (typeof window !== 'undefined') {
        try {
          sessionStorage.setItem(`prepup_cached_stats_${user.id}`, JSON.stringify(data))
        } catch {
          /* ignore */
        }
      }
    } catch {
      /* silent */
    }
  }, [user.id])

  const loadNotes = useCallback(async () => {
    try {
      const res = await fetch('/api/notes')
      if (!res.ok) throw new Error()
      setNotes(await res.json())
    } catch {
      /* silent */
    } finally {
      setLoadingNotes(false)
    }
  }, [])

  const loadHighlights = useCallback(async () => {
    try {
      const res = await fetch('/api/highlights')
      if (!res.ok) throw new Error()
      setHighlights(await res.json())
    } catch {
      /* silent */
    }
  }, [])

  useEffect(() => {
    loadTopics()
    loadQuestions()
    loadStats()
    loadNotes()
    loadHighlights()
    fetch('/api/settings')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!d) return
        const ids = Array.isArray(d.myTopicIds) && d.myTopicIds.length > 0 ? d.myTopicIds : null
        setMyTopicIds(ids)
        const archT = Array.isArray(d.archivedTopicIds) ? d.archivedTopicIds : []
        const archQ = Array.isArray(d.archivedQuestionIds) ? d.archivedQuestionIds : []
        const mods = !user.isAdmin && Array.isArray(d.allowedModules) ? d.allowedModules.map(String) : null
        setArchivedTopicIds(archT)
        setArchivedQuestionIds(archQ)
        setAllowedModules(mods)
        if (mods && activeTab !== 'settings' && !mods.includes(activeTab)) {
          setActiveTab(mods[0] ?? 'settings')
        }
        try {
          if (ids === null) localStorage.removeItem(`prepup_my_topics_${user.id}`)
          else localStorage.setItem(`prepup_my_topics_${user.id}`, JSON.stringify(ids))
          localStorage.setItem(`prepup_archived_topics_${user.id}`, JSON.stringify(archT))
          localStorage.setItem(`prepup_archived_questions_${user.id}`, JSON.stringify(archQ))
          if (mods === null) localStorage.removeItem(`prepup_allowed_modules_${user.id}`)
          else localStorage.setItem(`prepup_allowed_modules_${user.id}`, JSON.stringify(mods))
        } catch {
          /* ignore */
        }
      })
      .catch(() => {})
    const onThemeSync = () => {
      setTheme(document.documentElement.classList.contains('dark') ? 'dark' : 'light')
    }
    const onRefresh = () => {
      loadStats()
      loadTopics()
    }
    const onStudyTick = (e: Event) => {
      const delta = (e as CustomEvent<{ deltaSec?: number }>).detail?.deltaSec ?? 1
      setPendingStudySec((prev) => prev + delta)
    }
    const onStudyFlushing = (e: Event) => {
      const amount = (e as CustomEvent<{ amount?: number }>).detail?.amount ?? 0
      if (amount <= 0) return
      setPendingStudySec((prev) => Math.max(0, prev - amount))
      setFlushedStudyDelta((prev) => prev + amount)
    }
    const onStudySynced = (e: Event) => {
      const { requestedSec = 0, addedSec = 0 } =
        (e as CustomEvent<{ requestedSec?: number; addedSec?: number }>).detail ?? {}
      const diff = addedSec - requestedSec
      if (diff !== 0) {
        setFlushedStudyDelta((prev) => Math.max(0, prev + diff))
      }
    }
    window.addEventListener('preppup-refresh', onRefresh)
    window.addEventListener('preppup-highlights-changed', loadHighlights)
    window.addEventListener('preppup-study-tick', onStudyTick)
    window.addEventListener('preppup-study-flushing', onStudyFlushing)
    window.addEventListener('preppup-study-synced', onStudySynced)
    window.addEventListener('preppup-theme-changed', onThemeSync)
    return () => {
      window.removeEventListener('preppup-refresh', onRefresh)
      window.removeEventListener('preppup-highlights-changed', loadHighlights)
      window.removeEventListener('preppup-study-tick', onStudyTick)
      window.removeEventListener('preppup-study-flushing', onStudyFlushing)
      window.removeEventListener('preppup-study-synced', onStudySynced)
      window.removeEventListener('preppup-theme-changed', onThemeSync)
    }
  }, [])

  const refreshAll = () => {
    loadQuestions()
    loadTopics()
    loadStats()
    loadNotes()
    loadHighlights()
  }

  const handleProgressUpdate = async (
    questionId: number,
    status: string,
    confidence?: 'EASY' | 'MEDIUM' | 'HARD'
  ) => {
    const nowIso = new Date().toISOString()
    const confDays = confidence === 'EASY' ? 7 : confidence === 'MEDIUM' ? 3 : confidence === 'HARD' ? 1 : null
    const optimisticNextReview = confDays
      ? new Date(Date.now() + confDays * 24 * 60 * 60 * 1000).toISOString()
      : null
    setQuestions((qs) =>
      qs.map((q) =>
        q.id === questionId
          ? {
              ...q,
              progress:
                status === 'CLEAR'
                  ? null
                  : {
                      status,
                      box: q.progress?.box ?? 0,
                      nextReviewAt: optimisticNextReview ?? q.progress?.nextReviewAt ?? null,
                      lastReviewedAt: nowIso,
                      revisionCount: (q.progress?.revisionCount ?? 0) + 1,
                      correctCount: q.progress?.correctCount ?? 0,
                      wrongCount: q.progress?.wrongCount ?? 0,
                    },
            }
          : q
      )
    )
    try {
      const res = await fetch('/api/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ questionId, status, ...(confidence ? { confidence } : {}) }),
      })
      if (!res.ok) throw new Error()
      const data = await res.json()
      if (data?.lastReviewedAt || data?.nextReviewAt) {
        setQuestions((qs) =>
          qs.map((q) =>
            q.id === questionId && q.progress
              ? {
                  ...q,
                  progress: {
                    ...q.progress,
                    ...(data.lastReviewedAt ? { lastReviewedAt: data.lastReviewedAt } : {}),
                    ...(data.nextReviewAt ? { nextReviewAt: data.nextReviewAt } : {}),
                  },
                }
              : q
          )
        )
      }
      loadStats()
      loadTopics()
    } catch {
      toast({ title: 'Failed to save progress', variant: 'destructive' })
      loadQuestions()
    }
  }

  const handleNoteAdded = (q: Question, note: Note) => {
    setQuestions((qs) => qs.map((x) => (x.id === q.id ? { ...x, notes: [note, ...x.notes] } : x)))
    setNotes((ns) => [note, ...ns])
    loadStats()
  }

  const handleNoteDeleted = (q: Question, noteId: number) => {
    setQuestions((qs) =>
      qs.map((x) => (x.id === q.id ? { ...x, notes: x.notes.filter((n) => n.id !== noteId) } : x))
    )
    setNotes((ns) => ns.filter((n) => n.id !== noteId))
    loadStats()
  }

  const goToQuestions = (topicId?: number | string) => {
    setTopicFilter(topicId !== undefined ? String(topicId) : 'all')
    setJumpSearch('')
    setActiveTab('questions')
  }

  const goToQuestion = (_questionId: number, questionText: string) => {
    setTopicFilter('all')
    setJumpSearch(questionText.slice(0, 80))
    setActiveTab('questions')
  }

  const goTo = (tab: string, topicId?: number, opts?: { drillWeak?: boolean }) => {
    if (tab === 'questions' && topicId !== undefined) {
      setTopicFilter(String(topicId))
      setJumpSearch('')
    }
    if (tab === 'mcq' && topicId !== undefined) {
      setMcqTopic(String(topicId))
    }
    if (tab === 'study') setStudyDrill(opts?.drillWeak ?? false)
    setActiveTab(tab)
  }

  const goToCodeLab = (opts?: { tag?: string; slug?: string }) => {
    setCodeLabTarget(opts ?? {})
    setActiveTab('code')
  }

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground overflow-x-clip">
      {/* Silent study-time tracker (heartbeats while the tab is visible) */}
      <StudyTracker source={activeTab} />
      {/* HEADER */}
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 min-h-14 sm:h-16 py-1.5 sm:py-0 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 shrink-0">
            <div
              className={`flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl text-white shadow-md ${
                stealth
                  ? 'bg-slate-700 dark:bg-slate-800'
                  : 'bg-gradient-to-br from-emerald-500 to-teal-700'
              }`}
            >
              {stealth ? (
                <Terminal className="h-4 w-4 sm:h-5 sm:w-5" />
              ) : (
                <BrainCircuit className="h-4 w-4 sm:h-5 sm:w-5" />
              )}
            </div>
            <div>
              <h1 className="font-bold text-sm sm:text-lg leading-tight whitespace-nowrap">
                {stealth ? 'EngWiki' : 'PrepUp'}
              </h1>
              <p className="hidden lg:block text-[11px] text-muted-foreground whitespace-nowrap">
                {stealth
                  ? 'Internal Service & Architecture Reference'
                  : 'Your topics · Your questions · Smart revision'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2 text-xs min-w-0">
            <button
              onClick={toggleBossMode}
              title="Panic / Boss Screen (Ctrl+Shift+X or Esc×2)"
              aria-label="Open production logs view"
              className="inline-flex items-center justify-center rounded-full border border-border bg-muted text-foreground hover:bg-muted/80 h-7 w-7 transition-colors shrink-0"
            >
              <Terminal className="h-3.5 w-3.5 text-slate-600 dark:text-slate-300" />
            </button>
            <button
              onClick={toggleStealth}
              title={
                stealth
                  ? 'Work Stealth Skin ON (Alt+W to switch back)'
                  : 'Switch to Office Work Skin (Alt+W)'
              }
              aria-label="Toggle work stealth skin"
              className={`inline-flex items-center justify-center rounded-full border h-7 w-7 transition-colors shrink-0 ${
                stealth
                  ? 'border-slate-500 bg-slate-800 text-slate-100'
                  : 'border-border bg-muted text-foreground hover:bg-muted/80'
              }`}
            >
              {stealth ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            </button>
            <button
              onClick={toggleTheme}
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label="Toggle dark mode"
              className="inline-flex items-center justify-center rounded-full border border-border bg-muted text-foreground hover:bg-muted/80 h-7 w-7 transition-colors shrink-0"
            >
              {theme === 'dark' ? (
                <Sun className="h-3.5 w-3.5 text-amber-400" />
              ) : (
                <Moon className="h-3.5 w-3.5 text-slate-600" />
              )}
            </button>
            <button
              onClick={() => setLang(lang === 'en' ? 'hi' : 'en')}
              title={lang === 'en' ? 'Switch to Hinglish' : 'Switch to English'}
              className={`inline-flex items-center gap-1 rounded-full font-semibold px-2 sm:px-2.5 py-1 transition-colors border shrink-0 ${
                lang === 'hi'
                  ? 'bg-violet-600 text-white border-violet-600'
                  : 'bg-muted text-foreground border-border hover:border-violet-400'
              }`}
            >
              <Languages className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{lang === 'hi' ? 'हिं Hinglish' : 'EN'}</span>
              <span className="sm:hidden">{lang === 'hi' ? 'हिं' : 'EN'}</span>
            </button>
            {!stealth && stats && stats.streak > 0 && (
              <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 font-semibold px-2.5 py-1">
                <Flame className="h-3.5 w-3.5" />
                {stats.streak}
              </span>
            )}
            {!stealth && stats && stats.level && (
              <span className="hidden xl:inline-flex items-center gap-1 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 font-semibold px-2.5 py-1 whitespace-nowrap">
                <Sparkles className="h-3.5 w-3.5" />
                Lv {stats.level.level} · {stats.xp} XP
              </span>
            )}
            {stats && (
              <div className="inline-flex items-center shrink-0">
                <button
                  onClick={() => setActiveTab('profile')}
                  title={`Today: ${fmtHeaderTime((stats.todayStudySec ?? 0) + flushedStudyDelta + pendingStudySec)} · All Time: ${fmtHeaderTime((stats.totalStudySec ?? 0) + flushedStudyDelta + pendingStudySec)} (Click for full breakdown)`}
                  className="inline-flex items-center gap-1.5 sm:gap-2 rounded-l-full border border-sky-200 dark:border-sky-800/80 bg-sky-50 dark:bg-sky-950/60 text-sky-800 dark:text-sky-200 hover:bg-sky-100 dark:hover:bg-sky-900/60 px-2 sm:px-3 py-1 transition-colors"
                >
                  <span className="relative flex h-2 w-2 shrink-0">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                  </span>
                  <Clock className="hidden sm:inline h-3.5 w-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
                  <span className="inline-flex items-center gap-1">
                    <span className="hidden sm:inline text-[10px] uppercase tracking-wide opacity-75 font-semibold">Today</span>
                    <span className="font-mono font-bold tabular-nums text-[11px] sm:text-xs">
                      {fmtHeaderTime((stats.todayStudySec ?? 0) + flushedStudyDelta + pendingStudySec)}
                    </span>
                  </span>
                  <span className="hidden xl:inline-flex items-center gap-1 pl-2 border-l border-sky-300 dark:border-sky-700">
                    <span className="text-[10px] uppercase tracking-wide opacity-75 font-semibold">All Time</span>
                    <span className="font-mono font-semibold tabular-nums text-xs">
                      {fmtHeaderTime((stats.totalStudySec ?? 0) + flushedStudyDelta + pendingStudySec)}
                    </span>
                  </span>
                </button>
                <button
                  onClick={() => setLogStudyOpen(true)}
                  title="Log external study time (ChatGPT / LeetCode / Docs)"
                  aria-label="Log external study time"
                  className="inline-flex items-center justify-center rounded-r-full border border-l-0 border-sky-200 dark:border-sky-800/80 bg-sky-100/80 dark:bg-sky-900/60 text-sky-700 dark:text-sky-300 hover:bg-sky-200 dark:hover:bg-sky-800/80 px-1.5 py-1 transition-colors h-[26px] sm:h-[28px]"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
            <StudyStopwatch topics={visibleTopics} onLogged={loadStats} />
            <span className="hidden xl:inline text-muted-foreground whitespace-nowrap">{visibleQuestions.length} Q</span>

            {/* MY STUDY TRACK / TOPIC FILTER BUTTON */}
            <button
              onClick={() => setTrackDialogOpen(true)}
              title="Choose or add topics and modules to study"
              className={`inline-flex items-center gap-1 rounded-full font-semibold px-2 sm:px-2.5 py-1 transition-colors border text-xs shrink-0 whitespace-nowrap ${
                myTopicIds
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm hover:bg-emerald-500'
                  : 'bg-muted text-foreground border-border hover:border-emerald-400 hover:text-emerald-600'
              }`}
            >
              <Filter className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">
                {myTopicIds ? `My Track (${visibleTopics.length}/${topics.length})` : 'My Track'}
              </span>
              {myTopicIds && <span className="sm:hidden text-[11px]">{visibleTopics.length}</span>}
            </button>

            {/* USER MENU */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/60 hover:bg-muted px-1.5 py-1 transition-colors"
                  title="Account"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-700 text-[11px] font-bold text-white">
                    {user.name.charAt(0).toUpperCase()}
                  </span>
                  <span className="hidden sm:inline max-w-[110px] truncate font-semibold">{user.name}</span>
                  <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                <DropdownMenuLabel>
                  <p className="text-sm font-semibold truncate">{user.name}</p>
                  <p className="text-xs font-normal text-muted-foreground truncate">{user.email}</p>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={onLogout}
                  className="text-rose-600 focus:text-rose-600 focus:bg-rose-50 dark:focus:bg-rose-950/50 cursor-pointer"
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
        {stats && (
          <div className="sm:hidden border-t border-border/50 px-3 py-1.5 flex items-center justify-between gap-2 text-[11px] bg-muted/20">
            <div className="flex items-center gap-1.5">
              {stats.streak > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 font-semibold px-2 py-0.5">
                  <Flame className="h-3 w-3" /> {stats.streak}d
                </span>
              )}
              {stats.level && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 font-semibold px-2 py-0.5">
                  <Sparkles className="h-3 w-3" /> Lv {stats.level.level} · {stats.xp} XP
                </span>
              )}
            </div>
            <span className="font-mono text-muted-foreground tabular-nums">
              All: {fmtHeaderTime((stats.totalStudySec ?? 0) + flushedStudyDelta + pendingStudySec)}
            </span>
          </div>
        )}
      </header>

      {/* MAIN */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-3 sm:px-4 py-4 sm:py-8 pb-24 sm:pb-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <div className="hidden sm:block sticky top-16 z-40 bg-background/95 backdrop-blur py-2 -mx-4 px-4 border-b sm:border-0 mb-4 sm:mb-6">
            <TabsList className="flex flex-wrap w-full h-auto p-1 gap-1 justify-start">
              {canAccessModule('dashboard') && (
                <TabsTrigger value="dashboard" className="text-xs sm:text-sm px-3 py-1.5 shrink-0 whitespace-nowrap">
                  <LayoutDashboard className="h-4 w-4" />
                  <span className="ml-1.5">Dashboard</span>
                </TabsTrigger>
              )}
              {canAccessModule('planner') && (
                <TabsTrigger value="planner" className="text-xs sm:text-sm px-3 py-1.5 shrink-0 whitespace-nowrap">
                  <CalendarDays className="h-4 w-4 text-violet-500" />
                  <span className="ml-1.5 font-medium">Planner</span>
                </TabsTrigger>
              )}
              {canAccessModule('topics') && (
                <TabsTrigger value="topics" className="text-xs sm:text-sm px-3 py-1.5 shrink-0 whitespace-nowrap">
                  <FolderOpen className="h-4 w-4" />
                  <span className="ml-1.5">Topics</span>
                </TabsTrigger>
              )}
              {canAccessModule('questions') && (
                <TabsTrigger value="questions" className="text-xs sm:text-sm px-3 py-1.5 shrink-0 whitespace-nowrap">
                  <BookOpen className="h-4 w-4" />
                  <span className="ml-1.5">Questions</span>
                </TabsTrigger>
              )}
              {canAccessModule('questions') && (
                <TabsTrigger value="reading" className="text-xs sm:text-sm px-3 py-1.5 shrink-0 whitespace-nowrap">
                  <BookOpenText className="h-4 w-4 text-emerald-500" />
                  <span className="ml-1.5">Reading</span>
                </TabsTrigger>
              )}
              {canAccessModule('study') && (
                <TabsTrigger value="study" className="text-xs sm:text-sm px-3 py-1.5 shrink-0 whitespace-nowrap">
                  <Zap className="h-4 w-4 text-emerald-500" />
                  <span className="ml-1.5">Smart Study</span>
                </TabsTrigger>
              )}
              {canAccessModule('cards') && (
                <TabsTrigger value="cards" className="text-xs sm:text-sm px-3 py-1.5 shrink-0 whitespace-nowrap">
                  <Layers className="h-4 w-4" />
                  <span className="ml-1.5">Cards</span>
                </TabsTrigger>
              )}
              {canAccessModule('mcq') && (
                <TabsTrigger value="mcq" className="text-xs sm:text-sm px-3 py-1.5 shrink-0 whitespace-nowrap">
                  <ListChecks className="h-4 w-4" />
                  <span className="ml-1.5">MCQ Test</span>
                </TabsTrigger>
              )}
              {canAccessModule('sql') && (
                <TabsTrigger value="sql" className="text-xs sm:text-sm px-3 py-1.5 shrink-0 whitespace-nowrap">
                  <Database className="h-4 w-4" />
                  <span className="ml-1.5">SQL Lab</span>
                </TabsTrigger>
              )}
              {canAccessModule('sql') && (
                <TabsTrigger value="mongo" className="text-xs sm:text-sm px-3 py-1.5 shrink-0 whitespace-nowrap">
                  <Database className="h-4 w-4 text-emerald-500" />
                  <span className="ml-1.5">Mongo Lab</span>
                </TabsTrigger>
              )}
              {canAccessModule('sql') && (
                <TabsTrigger value="redis" className="text-xs sm:text-sm px-3 py-1.5 shrink-0 whitespace-nowrap">
                  <Cpu className="h-4 w-4 text-rose-500" />
                  <span className="ml-1.5">Redis Lab</span>
                </TabsTrigger>
              )}
              {canAccessModule('code') && (
                <TabsTrigger value="code" className="text-xs sm:text-sm px-3 py-1.5 shrink-0 whitespace-nowrap">
                  <Code2 className="h-4 w-4 text-blue-500" />
                  <span className="ml-1.5">Code Lab</span>
                </TabsTrigger>
              )}
              {canAccessModule('games') && (
                <TabsTrigger value="games" className="text-xs sm:text-sm px-3 py-1.5 shrink-0 whitespace-nowrap">
                  <Gamepad2 className="h-4 w-4" />
                  <span className="ml-1.5">Games</span>
                </TabsTrigger>
              )}
              {canAccessModule('friends') && (
                <TabsTrigger value="friends" className="text-xs sm:text-sm px-3 py-1.5 shrink-0 whitespace-nowrap">
                  <Users className="h-4 w-4" />
                  <span className="ml-1.5">Friends</span>
                </TabsTrigger>
              )}
              {canAccessModule('insights') && (
                <TabsTrigger value="insights" className="text-xs sm:text-sm px-3 py-1.5 shrink-0 whitespace-nowrap">
                  <BarChart3 className="h-4 w-4" />
                  <span className="ml-1.5">Insights</span>
                </TabsTrigger>
              )}
              {canAccessModule('notes') && (
                <TabsTrigger value="notes" className="text-xs sm:text-sm px-3 py-1.5 shrink-0 whitespace-nowrap">
                  <StickyNote className="h-4 w-4" />
                  <span className="ml-1.5">Notes</span>
                </TabsTrigger>
              )}
              {canAccessModule('profile') && (
                <TabsTrigger value="profile" className="text-xs sm:text-sm px-3 py-1.5 shrink-0 whitespace-nowrap">
                  <UserRound className="h-4 w-4" />
                  <span className="ml-1.5">Profile</span>
                </TabsTrigger>
              )}
              <TabsTrigger value="settings" className="text-xs sm:text-sm px-3 py-1.5 shrink-0 whitespace-nowrap">
                <Settings className="h-4 w-4" />
                <span className="ml-1.5">Settings</span>
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="dashboard" className="mt-0">
            <Dashboard
              stats={stats}
              onGoTo={goTo}
              drillWeak={studyDrill}
              onDrillChange={setStudyDrill}
              myTopicIds={myTopicIds}
              visibleTopicsCount={visibleTopics.length}
              totalTopicsCount={topics.length}
              onOpenMyTopics={() => setTrackDialogOpen(true)}
            />
          </TabsContent>

          <TabsContent value="planner" className="mt-0">
            <PlannerTab
              topics={visibleTopics}
              onGoToTopic={(topicId) => goTo('questions', topicId)}
            />
          </TabsContent>

          <TabsContent value="topics" className="mt-0">
            <TopicsManager
              topics={visibleTopics}
              questions={visibleQuestions}
              canManage={!!user.isAdmin}
              myTopicIds={myTopicIds}
              totalAllTopicsCount={topics.length}
              onOpenMyTopics={() => setTrackDialogOpen(true)}
              archivedTopics={archivedTopics}
              onToggleArchiveTopic={toggleArchiveTopic}
              onTopicsChanged={() => {
                loadTopics()
                loadStats()
              }}
              onGoToQuestions={goToQuestions}
              onGoToMcq={(topicId) => goTo('mcq', topicId)}
            />
          </TabsContent>

          <TabsContent value="questions" className="mt-0">
            <QuestionBank
              topics={visibleTopics}
              questions={visibleQuestions}
              archivedQuestions={archivedQuestions}
              archivedQuestionIds={archivedQuestionIds}
              onToggleArchiveQuestion={toggleArchiveQuestion}
              loading={loadingQuestions}
              initialTopicId={topicFilter}
              initialSearch={jumpSearch}
              canManage={!!user.isAdmin}
              myTopicIds={myTopicIds}
              totalAllTopicsCount={topics.length}
              onOpenMyTopics={() => setTrackDialogOpen(true)}
              onQuestionsChange={setQuestions}
              onRefresh={refreshAll}
              onProgressUpdate={handleProgressUpdate}
              onNoteAdded={handleNoteAdded}
              onNoteDeleted={handleNoteDeleted}
              onGoToTopics={() => setActiveTab('topics')}
              onGoToCodeLab={goToCodeLab}
            />
          </TabsContent>

          <TabsContent value="reading" className="mt-0">
            <ReadingHub />
          </TabsContent>

          <TabsContent value="study" className="mt-0">
            <SmartStudy
              key={`study-${studyDrill ? 'weak' : 'normal'}-${myTopicIds ? myTopicIds.join(',') : 'all'}`}
              drillWeak={studyDrill}
              onSessionEnd={refreshAll}
              onGoToQuestions={() => goToQuestions('all')}
            />
          </TabsContent>

          <TabsContent value="cards" className="mt-0">
            <Flashcards
              questions={visibleQuestions}
              topics={visibleTopics}
              loading={loadingQuestions}
              onProgressUpdate={handleProgressUpdate}
            />
          </TabsContent>

          <TabsContent value="mcq" className="mt-0">
            <McqTest
              key={`mcq-${mcqTopic}-${myTopicIds ? myTopicIds.join(',') : 'all'}`}
              topics={visibleTopics}
              initialTopicId={mcqTopic}
              onAttemptSaved={refreshAll}
            />
          </TabsContent>

          <TabsContent value="sql" className="mt-0">
            <SqlPlayground onSolved={loadStats} />
          </TabsContent>

          <TabsContent value="mongo" className="mt-0">
            <MongoPlayground />
          </TabsContent>

          <TabsContent value="redis" className="mt-0">
            <RedisPlayground />
          </TabsContent>

          <TabsContent value="code" className="mt-0">
            <CodeLab
              key={codeLabTarget.slug ?? codeLabTarget.tag ?? 'all'}
              initialTag={codeLabTarget.tag}
              initialSlug={codeLabTarget.slug}
            />
          </TabsContent>

          <TabsContent value="friends" className="mt-0">
            <FriendsTab />
          </TabsContent>

          <TabsContent value="games" className="mt-0">
            <GamesHub
              key={`games-${myTopicIds ? myTopicIds.join(',') : 'all'}`}
              topics={visibleTopics}
              onRefresh={refreshAll}
            />
          </TabsContent>

          <TabsContent value="insights" className="mt-0">
            <Insights onGoTo={goTo} drillWeak={studyDrill} onDrillChange={setStudyDrill} />
          </TabsContent>

          <TabsContent value="notes" className="mt-0">
            <NotesPanel
              notes={notes}
              highlights={highlights}
              loading={loadingNotes}
              onNoteDeleted={(id) => setNotes((ns) => ns.filter((n) => n.id !== id))}
              onHighlightDeleted={(id) => setHighlights((hs) => hs.filter((h) => h.id !== id))}
              onGoToQuestions={() => goToQuestions('all')}
              onGoToQuestion={goToQuestion}
            />
          </TabsContent>

          <TabsContent value="profile" className="mt-0">
            <ProfileTab user={user} />
          </TabsContent>

          <TabsContent value="settings" className="mt-0">
            <SettingsPanel
              dailyGoal={stats?.dailyGoal ?? 10}
              onRefresh={refreshAll}
              user={user}
              onLogout={onLogout}
              canManage={!!user.isAdmin}
              myTopicIds={myTopicIds}
              visibleTopicsCount={visibleTopics.length}
              totalTopicsCount={topics.length}
              onOpenMyTopics={() => setTrackDialogOpen(true)}
            />
          </TabsContent>
        </Tabs>
      </main>

      {trackDialogOpen && (
        <MyTopicsDialog
          open={trackDialogOpen}
          onOpenChange={setTrackDialogOpen}
          allTopics={topics}
          selectedTopicIds={myTopicIds}
          onSaved={handleMyTopicsSaved}
        />
      )}

      <ExternalStudyControls
        topics={visibleTopics}
        open={logStudyOpen}
        onOpenChange={setLogStudyOpen}
        onLogged={loadStats}
      />

      {/* FOOTER */}
      <footer className="border-t bg-background mt-auto pb-20 sm:pb-0">
        <div className="max-w-6xl mx-auto px-4 py-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs sm:text-sm text-muted-foreground">
          <p className="flex items-center gap-1.5">
            {stealth ? (
              <>
                <Terminal className="h-3.5 w-3.5 text-slate-500" />
                EngWiki — Internal Engineering Reference
              </>
            ) : (
              <>
                <BrainCircuit className="h-3.5 w-3.5 text-emerald-600" />
                PrepUp — built for interview preparation
              </>
            )}
          </p>
          <p>
            {stealth
              ? 'Service Architecture · SQL · Distributed Systems'
              : 'Consistency beats intensity — a few cards every day 💪'}
          </p>
        </div>
      </footer>

      {/* MOBILE BOTTOM NAV */}
      <BottomNav
        active={activeTab}
        onChange={setActiveTab}
        allowedModules={user.isAdmin ? null : allowedModules}
      />
    </div>
  )
}

export default function Home() {
  // undefined = still checking the session, null = logged out, user = logged in
  const [user, setUser] = useState<AuthUser | null | undefined>(undefined)

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((d) => setUser(d.user ?? null))
      .catch(() => setUser(null))
  }, [])

  const logout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' })
    } catch {
      /* ignore */
    }
    if (typeof window !== 'undefined') {
      localStorage.removeItem('prepup_active_tab')
      localStorage.removeItem('prepup_selected_track')
    }
    // full reload clears all in-memory caches (highlights, etc.)
    window.location.reload()
  }

  return (
    <LangProvider>
      <StealthProvider>
        {user === undefined ? (
          <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-background">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-700 text-white shadow-md">
              <BrainCircuit className="h-6 w-6" />
            </div>
            <p className="text-sm text-muted-foreground animate-pulse">Loading PrepUp…</p>
          </div>
        ) : user === null ? (
          <AuthScreen onAuth={setUser} />
        ) : (
          <HomeInner user={user} onLogout={logout} />
        )}
      </StealthProvider>
    </LangProvider>
  )
}
