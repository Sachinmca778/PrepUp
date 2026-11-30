import type { ElementType } from 'react'
import {
  Book,
  Code2,
  Database,
  Globe2,
  Brain,
  Briefcase,
  Beaker,
  Calculator,
  Cpu,
  ShieldCheck,
  Layers,
  PenLine,
  FileText,
  Wrench,
  Server,
  Bug,
  Boxes,
  Binary,
  Coffee,
  Leaf,
  CheckCircle2,
} from 'lucide-react'

// ---------------- Categories ----------------

export const CATEGORY_STYLES: Record<
  string,
  { icon: ElementType; chip: string; bar: string; gradient: string; border: string }
> = {
  'Backend Development': {
    icon: Server,
    chip: 'bg-violet-100 text-violet-800 dark:bg-violet-900/50 dark:text-violet-300',
    bar: 'bg-violet-500',
    gradient: 'from-violet-500 to-purple-600',
    border: 'border-violet-200 dark:border-violet-900',
  },
  'DSA & Problem Solving': {
    icon: Brain,
    chip: 'bg-orange-100 text-orange-800 dark:bg-orange-900/50 dark:text-orange-300',
    bar: 'bg-orange-500',
    gradient: 'from-orange-500 to-amber-600',
    border: 'border-orange-200 dark:border-orange-900',
  },
  'QA Engineering': {
    icon: Bug,
    chip: 'bg-cyan-100 text-cyan-800 dark:bg-cyan-900/50 dark:text-cyan-300',
    bar: 'bg-cyan-500',
    gradient: 'from-cyan-500 to-teal-600',
    border: 'border-cyan-200 dark:border-cyan-900',
  },
  'SQL & Database': {
    icon: Database,
    chip: 'bg-teal-100 text-teal-800 dark:bg-teal-900/50 dark:text-teal-300',
    bar: 'bg-teal-500',
    gradient: 'from-teal-500 to-emerald-600',
    border: 'border-teal-200 dark:border-teal-900',
  },
  'Java Fundamentals': {
    icon: Coffee,
    chip: 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300',
    bar: 'bg-amber-500',
    gradient: 'from-amber-600 to-yellow-600',
    border: 'border-amber-200 dark:border-amber-900',
  },
  'Spring Boot Fundamentals': {
    icon: Leaf,
    chip: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300',
    bar: 'bg-emerald-500',
    gradient: 'from-emerald-600 to-green-600',
    border: 'border-emerald-200 dark:border-emerald-900',
  },
  'System Design & Architecture': {
    icon: Layers,
    chip: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/50 dark:text-indigo-300',
    bar: 'bg-indigo-500',
    gradient: 'from-indigo-500 to-purple-600',
    border: 'border-indigo-200 dark:border-indigo-900',
  },
  'Messaging & Streaming': {
    icon: Cpu,
    chip: 'bg-rose-100 text-rose-800 dark:bg-rose-900/50 dark:text-rose-300',
    bar: 'bg-rose-500',
    gradient: 'from-rose-500 to-pink-600',
    border: 'border-rose-200 dark:border-rose-900',
  },
  'DevOps & Cloud': {
    icon: Globe2,
    chip: 'bg-sky-100 text-sky-800 dark:bg-sky-900/50 dark:text-sky-300',
    bar: 'bg-sky-500',
    gradient: 'from-sky-500 to-blue-600',
    border: 'border-sky-200 dark:border-sky-900',
  },
  General: {
    icon: Boxes,
    chip: 'bg-zinc-100 text-zinc-800 dark:bg-zinc-800/60 dark:text-zinc-300',
    bar: 'bg-zinc-500',
    gradient: 'from-zinc-500 to-slate-600',
    border: 'border-zinc-200 dark:border-zinc-800',
  },
}

export function categoryStyle(category: string) {
  return CATEGORY_STYLES[category] ?? CATEGORY_STYLES.General
}

export const TOPIC_ICONS: Record<string, ElementType> = {
  book: Book,
  code: Code2,
  database: Database,
  globe: Globe2,
  brain: Brain,
  briefcase: Briefcase,
  beaker: Beaker,
  calculator: Calculator,
  cpu: Cpu,
  shield: ShieldCheck,
  layers: Layers,
  pen: PenLine,
  file: FileText,
  wrench: Wrench,
  binary: Binary,
  coffee: Coffee,
  leaf: Leaf,
  'check-circle': CheckCircle2,
}

export const TOPIC_ICON_OPTIONS = Object.keys(TOPIC_ICONS)

export const TOPIC_COLOR_OPTIONS = [
  'emerald',
  'teal',
  'amber',
  'orange',
  'rose',
  'violet',
  'cyan',
  'fuchsia',
]

type ColorStyle = {
  chip: string
  dot: string
  gradient: string
  softBorder: string
}

export const colorMap: Record<string, ColorStyle> = {
  emerald: {
    chip: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300',
    dot: 'bg-emerald-500',
    gradient: 'from-emerald-500 to-teal-600',
    softBorder: 'border-emerald-200 dark:border-emerald-900',
  },
  teal: {
    chip: 'bg-teal-100 text-teal-800 dark:bg-teal-900/50 dark:text-teal-300',
    dot: 'bg-teal-500',
    gradient: 'from-teal-500 to-emerald-600',
    softBorder: 'border-teal-200 dark:border-teal-900',
  },
  amber: {
    chip: 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300',
    dot: 'bg-amber-500',
    gradient: 'from-amber-500 to-orange-600',
    softBorder: 'border-amber-200 dark:border-amber-900',
  },
  orange: {
    chip: 'bg-orange-100 text-orange-800 dark:bg-orange-900/50 dark:text-orange-300',
    dot: 'bg-orange-500',
    gradient: 'from-orange-500 to-amber-600',
    softBorder: 'border-orange-200 dark:border-orange-900',
  },
  rose: {
    chip: 'bg-rose-100 text-rose-800 dark:bg-rose-900/50 dark:text-rose-300',
    dot: 'bg-rose-500',
    gradient: 'from-rose-500 to-red-600',
    softBorder: 'border-rose-200 dark:border-rose-900',
  },
  violet: {
    chip: 'bg-violet-100 text-violet-800 dark:bg-violet-900/50 dark:text-violet-300',
    dot: 'bg-violet-500',
    gradient: 'from-violet-500 to-purple-600',
    softBorder: 'border-violet-200 dark:border-violet-900',
  },
  cyan: {
    chip: 'bg-cyan-100 text-cyan-800 dark:bg-cyan-900/50 dark:text-cyan-300',
    dot: 'bg-cyan-500',
    gradient: 'from-cyan-500 to-teal-600',
    softBorder: 'border-cyan-200 dark:border-cyan-900',
  },
  fuchsia: {
    chip: 'bg-fuchsia-100 text-fuchsia-800 dark:bg-fuchsia-900/50 dark:text-fuchsia-300',
    dot: 'bg-fuchsia-500',
    gradient: 'from-fuchsia-500 to-pink-600',
    softBorder: 'border-fuchsia-200 dark:border-fuchsia-900',
  },
}

export function colorStyle(color: string): ColorStyle {
  return colorMap[color] ?? colorMap.emerald
}

export function topicIcon(icon: string): ElementType {
  return TOPIC_ICONS[icon] ?? Book
}

export const difficultyStyle: Record<string, string> = {
  EASY: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300',
  MEDIUM: 'bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-300',
  HARD: 'bg-rose-100 text-rose-800 dark:bg-rose-900/60 dark:text-rose-300',
}

// ---- Bulk import text parser (client-side preview; server parses again) ----
export type ParsedBlock = {
  question: string
  answer: string
  explanation?: string
  codeExample?: string
  difficulty?: string
}

export function parseImportText(text: string): ParsedBlock[] {
  const blocks = text
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter(Boolean)

  const out: ParsedBlock[] = []
  const fieldMap: Record<string, string> = {
    Q: 'question',
    A: 'answer',
    E: 'explanation',
    C: 'codeExample',
    D: 'difficulty',
  }

  for (const block of blocks) {
    const lines = block.split('\n')
    let cur: Record<string, string> | null = null
    let field: string | null = null

    for (const raw of lines) {
      const m = raw.match(/^([QAECSD])[:.]\s*(.*)$/i)
      if (m) {
        const key = m[1].toUpperCase()
        const f = fieldMap[key]
        if (!f) continue
        if (f === 'question') {
          if (cur && cur.question && cur.answer) out.push(cur as ParsedBlock)
          cur = { question: m[2] }
        } else if (cur) {
          cur[f] = m[2]
        }
        field = f
      } else if (cur && field && raw.trim()) {
        cur[field] = cur[field] ? cur[field] + '\n' + raw : raw
      }
    }
    if (cur && cur.question && cur.answer) out.push(cur as ParsedBlock)
  }
  return out
}

export function getLocalDateString(d: Date = new Date()): string {
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function getYesterdayDateString(): string {
  const d = new Date()
  d.setDate(d.getDate() - 1)
  return getLocalDateString(d)
}

export function formatRelativeReviewed(isoString?: string | null): string | null {
  if (!isoString) return null
  const date = new Date(isoString)
  if (isNaN(date.getTime())) return null

  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  if (diffMs < 0) return 'Just now'

  const diffSec = Math.floor(diffMs / 1000)
  const diffMin = Math.floor(diffSec / 60)
  const diffHours = Math.floor(diffMin / 60)
  const diffDays = Math.floor(diffHours / 24)

  const timeStr = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true })

  if (diffMin < 1) return 'Just now'
  if (diffMin < 60) return `${diffMin}m ago`

  const todayStr = getLocalDateString(now)
  const dateStr = getLocalDateString(date)

  if (dateStr === todayStr) {
    return `Today (${timeStr})`
  }

  const yDate = new Date()
  yDate.setDate(yDate.getDate() - 1)
  if (dateStr === getLocalDateString(yDate)) {
    return `Yesterday (${timeStr})`
  }

  if (diffDays < 7) {
    return `${diffDays === 1 ? '1 day ago' : `${diffDays} days ago`} (${date.toLocaleDateString('en-US', { day: 'numeric', month: 'short' })})`
  }

  return `${date.toLocaleDateString('en-US', { day: 'numeric', month: 'short' })} (${diffDays} days ago)`
}

export const IMPORT_EXAMPLE = `Q: What is polymorphism?
A: One interface, many forms. Method overloading (compile-time) and overriding (runtime).
D: EASY

Q: Write a singleton class in Java
A: A class with a private constructor and a static getInstance method returning the single instance.
C: public class Singleton {
  private static Singleton instance;
  private Singleton() {}
  public static Singleton getInstance() {
    if (instance == null) instance = new Singleton();
    return instance;
  }
}`

// ---- Text-to-speech (Listen mode) ----

export function speakText(text: string, onEnd?: () => void): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false
  window.speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(text.slice(0, 1200))
  u.rate = 0.95
  if (onEnd) u.onend = onEnd
  window.speechSynthesis.speak(u)
  return true
}

export function stopSpeaking() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel()
  }
}
