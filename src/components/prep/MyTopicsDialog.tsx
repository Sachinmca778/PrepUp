'use client'

import { useMemo, useState } from 'react'
import {
  Check,
  ChevronDown,
  Filter,
  Loader2,
  RotateCcw,
  Search,
  Sparkles,
} from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/hooks/use-toast'
import { categoryStyle } from './helpers'
import type { Topic } from './types'

const ROLE_PRESETS: {
  id: string
  label: string
  emoji: string
  categories: string[]
}[] = [
  {
    id: 'backend',
    label: 'Java & Spring Backend',
    emoji: '☕',
    categories: [
      'Java Fundamentals',
      'Spring Boot Fundamentals',
      'Backend Development',
      'SQL & Database',
      'System Design & Architecture',
      'Messaging & Streaming',
    ],
  },
  {
    id: 'qa',
    label: 'QA & Automation',
    emoji: '🧪',
    categories: ['QA Engineering', 'SQL & Database'],
  },
  {
    id: 'devops',
    label: 'DevOps & Cloud',
    emoji: '🐧',
    categories: ['DevOps & Cloud', 'SQL & Database', 'System Design & Architecture'],
  },
  {
    id: 'dsa',
    label: 'DSA & Coding',
    emoji: '⚡',
    categories: ['DSA & Problem Solving'],
  },
]

export default function MyTopicsDialog({
  open,
  onOpenChange,
  allTopics,
  selectedTopicIds,
  onSaved,
}: {
  open: boolean
  onOpenChange: (v: boolean) => void
  allTopics: Topic[]
  selectedTopicIds: number[] | null
  onSaved: (next: number[] | null) => void
}) {
  const { toast } = useToast()

  // Local draft set: null means "All topics active"; otherwise explicit Set of topic IDs
  const [draftIds, setDraftIds] = useState<Set<number>>(() =>
    selectedTopicIds ? new Set(selectedTopicIds) : new Set(allTopics.map((t) => t.id))
  )
  const [search, setSearch] = useState('')
  const [expandedCats, setExpandedCats] = useState<Set<string>>(() => new Set())
  const [saving, setSaving] = useState(false)

  // Group allTopics by category
  const grouped = useMemo(() => {
    const map = new Map<string, Topic[]>()
    for (const t of allTopics) {
      const cat = t.category || 'General'
      if (!map.has(cat)) map.set(cat, [])
      map.get(cat)!.push(t)
    }
    const q = search.trim().toLowerCase()
    return [...map.entries()]
      .map(([name, list]) => {
        const filtered = q
          ? list.filter(
              (t) =>
                t.name.toLowerCase().includes(q) ||
                t.description.toLowerCase().includes(q) ||
                name.toLowerCase().includes(q)
            )
          : list
        return {
          name,
          allList: list,
          visibleList: filtered,
          totalQuestions: list.reduce((s, t) => s + t.totalQuestions, 0),
        }
      })
      .filter((g) => g.visibleList.length > 0)
  }, [allTopics, search])

  const allSelected = draftIds.size >= allTopics.length && allTopics.length > 0

  const selectedQuestionCount = useMemo(
    () => allTopics.reduce((s, t) => (draftIds.has(t.id) ? s + t.totalQuestions : s), 0),
    [allTopics, draftIds]
  )

  const toggleTopic = (id: number) => {
    setDraftIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const toggleCategory = (list: Topic[]) => {
    const allIn = list.every((t) => draftIds.has(t.id))
    setDraftIds((prev) => {
      const next = new Set(prev)
      for (const t of list) {
        if (allIn) next.delete(t.id)
        else next.add(t.id)
      }
      return next
    })
  }

  const applyPreset = (categories: string[]) => {
    const catSet = new Set(categories)
    const matched = allTopics.filter((t) => catSet.has(t.category || 'General')).map((t) => t.id)
    setDraftIds(new Set(matched))
    setExpandedCats(new Set(categories))
  }

  const toggleExpand = (cat: string) => {
    setExpandedCats((prev) => {
      const next = new Set(prev)
      if (next.has(cat)) next.delete(cat)
      else next.add(cat)
      return next
    })
  }

  const saveSelection = async (mode: 'custom' | 'all') => {
    if (saving) return
    let payload: number[] | null = null
    if (mode === 'custom') {
      if (draftIds.size === 0) {
        toast({ title: 'Kam se kam 1 topic select karein', variant: 'destructive' })
        return
      }
      payload = draftIds.size >= allTopics.length ? null : [...draftIds]
    }
    setSaving(true)
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ myTopicIds: payload }),
      })
      if (!res.ok) throw new Error()
      const data = await res.json()
      const saved: number[] | null = data.myTopicIds ?? null
      onSaved(saved)
      onOpenChange(false)
      toast({
        title: saved
          ? `Study Track updated — ${saved.length} topics active 🎯`
          : 'Showing all topics & modules 🌐',
        description: saved
          ? 'Ab app kholne par sirf aapke selected topics hi dikhenge. Kabhi bhi aur add kar sakte hain!'
          : undefined,
      })
    } catch {
      toast({ title: 'Failed to save study track', variant: 'destructive' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col p-0 gap-0 overflow-hidden">
        <DialogHeader className="px-5 pt-5 pb-3 border-b">
          <DialogTitle className="flex items-center gap-2 text-base sm:text-lg">
            <Filter className="h-4 w-4 text-emerald-600" />
            My Study Track — Select Topics & Modules
          </DialogTitle>
          <DialogDescription className="text-xs">
            Apne role (Software / QA / DevOps) ke hisaab se sirf wahi topics choose karein jo aapko padhne hain.
            Agli baar jab bhi open karenge, sirf wahi dikhenge — aur baad me kabhi bhi aur add kar sakte hain.
          </DialogDescription>
        </DialogHeader>

        {/* ROLE PRESETS + SEARCH */}
        <div className="px-5 py-3 border-b bg-muted/30 space-y-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold text-muted-foreground flex items-center gap-1 mr-1">
              <Sparkles className="h-3 w-3 text-amber-500" /> Quick Role:
            </span>
            {ROLE_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset.categories)}
                className="inline-flex items-center gap-1 rounded-full border bg-background hover:border-emerald-500 hover:text-emerald-700 dark:hover:text-emerald-300 px-2.5 py-1 text-[11px] font-semibold transition-colors"
              >
                <span>{preset.emoji}</span>
                <span>{preset.label}</span>
              </button>
            ))}
            <button
              type="button"
              onClick={() => setDraftIds(new Set(allTopics.map((t) => t.id)))}
              className="inline-flex items-center gap-1 rounded-full border bg-background hover:border-sky-500 px-2.5 py-1 text-[11px] font-semibold transition-colors"
            >
              🌐 Select All
            </button>
            <button
              type="button"
              onClick={() => setDraftIds(new Set())}
              className="inline-flex items-center gap-1 rounded-full border bg-background hover:border-rose-400 text-muted-foreground hover:text-rose-600 px-2.5 py-1 text-[11px] font-semibold transition-colors"
            >
              Clear
            </button>
          </div>

          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search topic or module (e.g. Redis, Linux, Selenium, Java, Kafka)..."
              className="h-8 pl-8 text-xs"
            />
          </div>
        </div>

        {/* CATEGORY & TOPIC LIST */}
        <div className="flex-1 overflow-y-auto px-5 py-3 space-y-2.5 min-h-[240px]">
          {grouped.length === 0 ? (
            <p className="text-center text-xs text-muted-foreground py-8">Koi topic match nahi hua</p>
          ) : (
            grouped.map((g) => {
              const selectedInCat = g.allList.filter((t) => draftIds.has(t.id)).length
              const allInCat = selectedInCat === g.allList.length
              const someInCat = selectedInCat > 0 && !allInCat
              const isExpanded = expandedCats.has(g.name) || search.trim().length > 0
              const cs = categoryStyle(g.name)
              const CatIcon = cs.icon

              return (
                <div key={g.name} className="rounded-xl border bg-card overflow-hidden">
                  <div className="flex items-center gap-2.5 px-3 py-2.5 bg-muted/25">
                    <button
                      type="button"
                      onClick={() => toggleCategory(g.allList)}
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                        allInCat
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : someInCat
                            ? 'bg-emerald-600/20 border-emerald-600 text-emerald-700 dark:text-emerald-300'
                            : 'border-muted-foreground/40 bg-background'
                      }`}
                      aria-label={`Toggle ${g.name}`}
                    >
                      {allInCat && <Check className="h-3 w-3" />}
                      {someInCat && <span className="h-1.5 w-1.5 rounded-xs bg-emerald-600" />}
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleExpand(g.name)}
                      className="flex-1 flex items-center justify-between gap-2 text-left min-w-0"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <CatIcon className="h-4 w-4 shrink-0 text-muted-foreground" />
                        <span className="font-semibold text-xs sm:text-sm truncate">{g.name}</span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Badge
                          variant="outline"
                          className={`text-[10px] border-0 ${
                            selectedInCat > 0 ? cs.chip : 'bg-muted text-muted-foreground'
                          }`}
                        >
                          {selectedInCat}/{g.allList.length} topics
                        </Badge>
                        <ChevronDown
                          className={`h-4 w-4 text-muted-foreground transition-transform ${
                            isExpanded ? 'rotate-180' : ''
                          }`}
                        />
                      </div>
                    </button>
                  </div>

                  {isExpanded && (
                    <div className="divide-y border-t">
                      {g.visibleList.map((t) => {
                        const checked = draftIds.has(t.id)
                        return (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => toggleTopic(t.id)}
                            className={`w-full flex items-center justify-between gap-3 px-3.5 py-2 text-left text-xs transition-colors ${
                              checked ? 'bg-emerald-50/50 dark:bg-emerald-950/20' : 'hover:bg-muted/40'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span
                                className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                                  checked
                                    ? 'bg-emerald-600 border-emerald-600 text-white'
                                    : 'border-muted-foreground/40 bg-background'
                                }`}
                              >
                                {checked && <Check className="h-3 w-3" />}
                              </span>
                              <span className="truncate font-medium">{t.name}</span>
                            </div>
                            <span className="text-[10px] text-muted-foreground shrink-0">
                              {t.totalQuestions} Q{t.mcqCount > 0 ? ` · ${t.mcqCount} MCQ` : ''}
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  )}
                </div>
              )
            })
          )}
        </div>

        {/* FOOTER */}
        <DialogFooter className="px-5 py-3 border-t bg-muted/20 flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div className="text-xs text-muted-foreground">
            {allSelected ? (
              <span>
                <strong>All {allTopics.length}</strong> topics selected ({selectedQuestionCount} Q)
              </span>
            ) : (
              <span>
                <strong>{draftIds.size}</strong> of {allTopics.length} topics selected ({selectedQuestionCount} Q)
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {selectedTopicIds !== null && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={saving}
                onClick={() => saveSelection('all')}
                className="text-xs"
              >
                <RotateCcw className="h-3.5 w-3.5 mr-1" /> Show All
              </Button>
            )}
            <Button
              type="button"
              size="sm"
              disabled={saving || draftIds.size === 0}
              onClick={() => saveSelection('custom')}
              className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs"
            >
              {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" /> : <Check className="h-3.5 w-3.5 mr-1" />}
              Save My Topics
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
