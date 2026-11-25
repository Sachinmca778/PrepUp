'use client'

import { useCallback, useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  LayoutDashboard,
  Map,
  BookOpen,
  Layers,
  Timer,
  StickyNote,
  Leaf,
  Github,
} from 'lucide-react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useToast } from '@/hooks/use-toast'
import Dashboard from '@/components/prep/Dashboard'
import Roadmap from '@/components/prep/Roadmap'
import QuestionBank from '@/components/prep/QuestionBank'
import Flashcards from '@/components/prep/Flashcards'
import MockInterview from '@/components/prep/MockInterview'
import NotesPanel from '@/components/prep/NotesPanel'
import type { Question, Topic, Stats, Note } from '@/components/prep/types'

export default function Home() {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [topics, setTopics] = useState<Topic[]>([])
  const [questions, setQuestions] = useState<Question[]>([])
  const [stats, setStats] = useState<Stats | null>(null)
  const [notes, setNotes] = useState<Note[]>([])
  const [loadingQuestions, setLoadingQuestions] = useState(true)
  const [loadingTopics, setLoadingTopics] = useState(true)
  const [loadingStats, setLoadingStats] = useState(true)
  const [loadingNotes, setLoadingNotes] = useState(true)
  const [topicFilter, setTopicFilter] = useState('all')
  const { toast } = useToast()

  const loadTopics = useCallback(async () => {
    try {
      const res = await fetch('/api/topics')
      if (!res.ok) throw new Error()
      const data = await res.json()
      setTopics(data)
    } catch {
      toast({ title: 'Topics load nahi hue', variant: 'destructive' })
    } finally {
      setLoadingTopics(false)
    }
  }, [toast])

  const loadQuestions = useCallback(async () => {
    setLoadingQuestions(true)
    try {
      const res = await fetch('/api/questions')
      if (!res.ok) throw new Error()
      const data = await res.json()
      setQuestions(data)
    } catch {
      toast({ title: 'Questions load nahi hue', variant: 'destructive' })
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
    } catch {
      /* silent */
    } finally {
      setLoadingStats(false)
    }
  }, [])

  const loadNotes = useCallback(async () => {
    try {
      const res = await fetch('/api/notes')
      if (!res.ok) throw new Error()
      const data = await res.json()
      setNotes(data)
    } catch {
      /* silent */
    } finally {
      setLoadingNotes(false)
    }
  }, [])

  useEffect(() => {
    loadTopics()
    loadQuestions()
    loadStats()
    loadNotes()
  }, [loadTopics, loadQuestions, loadStats, loadNotes])

  const refreshAll = () => {
    loadQuestions()
    loadTopics()
    loadStats()
    loadNotes()
  }

  const handleProgressUpdate = async (questionId: number, status: string) => {
    // optimistic update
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
                      revisionCount: (q.progress?.revisionCount ?? 0) + 1,
                    },
            }
          : q
      )
    )
    try {
      const res = await fetch('/api/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ questionId, status }),
      })
      if (!res.ok) throw new Error()
      loadStats()
      loadTopics()
      if (status === 'LEARNED')
        toast({ title: 'Shabash! ✓', description: 'Learned mark ho gaya' })
      if (status === 'REVISE') toast({ title: 'Revise list mein add ✓' })
    } catch {
      toast({ title: 'Progress save nahi hua', variant: 'destructive' })
      loadQuestions()
    }
  }

  const handleNoteAdded = (q: Question, note: Note) => {
    setQuestions((qs) =>
      qs.map((x) => (x.id === q.id ? { ...x, notes: [note, ...x.notes] } : x))
    )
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

  const handleQuestionDeleted = (questionId: number) => {
    setQuestions((qs) => qs.filter((q) => q.id !== questionId))
    refreshAll()
  }

  const goToQuestions = (topicSlug?: string) => {
    setTopicFilter(topicSlug ?? 'all')
    setActiveTab('questions')
  }

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      {/* ============ HEADER ============ */}
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-green-700 text-white shadow-md">
              <Leaf className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h1 className="font-bold text-base sm:text-lg leading-tight truncate">
                SpringBoot Prep Guru
              </h1>
              <p className="text-[11px] sm:text-xs text-muted-foreground truncate">
                Interview preparation — Desi style mein
              </p>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-1.5 text-xs text-muted-foreground">
            <Github className="h-3.5 w-3.5" />
            <span>62 Questions · 8 Topics</span>
          </div>
        </div>
      </header>

      {/* ============ HERO ============ */}
      <section className="border-b bg-gradient-to-b from-emerald-50 to-transparent dark:from-emerald-950/40">
        <div className="max-w-6xl mx-auto px-4 py-8 sm:py-12 text-center">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="text-2xl sm:text-4xl font-bold leading-tight mb-3">
              Spring Boot Interview ka{' '}
              <span className="bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                Full Preparation
              </span>{' '}
              — ek jagah
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Roadmap se shuru karo → questions practice karo → Hinglish explanation se concept
              pakka karo → flashcards se revise karo → mock interview se test karo.{' '}
              <b className="text-foreground">Sab kuch ek website mein!</b>
            </p>
          </motion.div>
        </div>
      </section>

      {/* ============ MAIN TABS ============ */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 py-6 sm:py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <div className="sticky top-16 z-40 bg-background/95 backdrop-blur py-2 -mx-4 px-4 border-b sm:border-0 mb-4 sm:mb-6">
            <TabsList className="w-full sm:w-auto grid grid-cols-3 sm:inline-flex h-auto sm:h-10 p-1 gap-0.5 overflow-x-auto">
              <TabsTrigger value="dashboard" className="text-xs sm:text-sm px-2 sm:px-3 py-2">
                <LayoutDashboard className="h-3.5 w-3.5 sm:mr-1.5" />
                <span className="hidden sm:inline">Dashboard</span>
              </TabsTrigger>
              <TabsTrigger value="roadmap" className="text-xs sm:text-sm px-2 sm:px-3 py-2">
                <Map className="h-3.5 w-3.5 sm:mr-1.5" />
                <span className="hidden sm:inline">Roadmap</span>
              </TabsTrigger>
              <TabsTrigger value="questions" className="text-xs sm:text-sm px-2 sm:px-3 py-2">
                <BookOpen className="h-3.5 w-3.5 sm:mr-1.5" />
                <span className="hidden sm:inline">Questions</span>
              </TabsTrigger>
              <TabsTrigger value="flashcards" className="text-xs sm:text-sm px-2 sm:px-3 py-2">
                <Layers className="h-3.5 w-3.5 sm:mr-1.5" />
                <span className="hidden sm:inline">Flashcards</span>
              </TabsTrigger>
              <TabsTrigger value="mock" className="text-xs sm:text-sm px-2 sm:px-3 py-2">
                <Timer className="h-3.5 w-3.5 sm:mr-1.5" />
                <span className="hidden sm:inline">Mock Interview</span>
              </TabsTrigger>
              <TabsTrigger value="notes" className="text-xs sm:text-sm px-2 sm:px-3 py-2">
                <StickyNote className="h-3.5 w-3.5 sm:mr-1.5" />
                <span className="hidden sm:inline">Notes</span>
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="dashboard" className="mt-0">
            {loadingStats ? (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="h-28 rounded-xl bg-muted animate-pulse" />
                ))}
              </div>
            ) : (
              <Dashboard
                stats={stats}
                topics={topics}
                onGoToQuestions={goToQuestions}
                onGoToQuiz={() => setActiveTab('mock')}
              />
            )}
          </TabsContent>

          <TabsContent value="roadmap" className="mt-0">
            <Roadmap topics={topics} onGoToQuestions={goToQuestions} />
          </TabsContent>

          <TabsContent value="questions" className="mt-0">
            <QuestionBank
              topics={topics}
              questions={questions}
              loading={loadingQuestions}
              initialTopic={topicFilter}
              onQuestionsChange={setQuestions}
              onProgressUpdate={handleProgressUpdate}
              onNoteAdded={handleNoteAdded}
              onNoteDeleted={handleNoteDeleted}
              onQuestionDeleted={handleQuestionDeleted}
              onRefresh={refreshAll}
            />
          </TabsContent>

          <TabsContent value="flashcards" className="mt-0">
            <Flashcards questions={questions} topics={topics} loading={loadingQuestions} />
          </TabsContent>

          <TabsContent value="mock" className="mt-0">
            <MockInterview topics={topics} onAttemptSaved={loadStats} />
          </TabsContent>

          <TabsContent value="notes" className="mt-0">
            <NotesPanel
              notes={notes}
              loading={loadingNotes}
              onNoteDeleted={(id) => setNotes((ns) => ns.filter((n) => n.id !== id))}
              onGoToQuestions={goToQuestions}
            />
          </TabsContent>
        </Tabs>
      </main>

      {/* ============ FOOTER ============ */}
      <footer className="border-t bg-background mt-auto">
        <div className="max-w-6xl mx-auto px-4 py-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs sm:text-sm text-muted-foreground">
          <p className="flex items-center gap-1.5">
            <Leaf className="h-3.5 w-3.5 text-emerald-600" />
            SpringBoot Prep Guru — Banaya gaya interview prep ko easy banane ke liye
          </p>
          <p>Consistency &gt; Intensity · Roz thoda practice karo 💪</p>
        </div>
      </footer>
    </div>
  )
}
