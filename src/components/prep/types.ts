export type Topic = {
  id: number
  slug: string
  name: string
  description: string
  icon: string
  color: string
  roadmapStep: number
  totalQuestions: number
  learned: number
}

export type Note = {
  id: number
  questionId: number
  content: string
  createdAt: string
  question: {
    id: number
    question: string
    topic: { name: string; color: string }
  }
}

export type Question = {
  id: number
  question: string
  answer: string
  hinglish: string | null
  codeExample: string | null
  difficulty: 'EASY' | 'MEDIUM' | 'HARD'
  isCustom: boolean
  topic: { name: string; slug: string; color: string }
  progress: { status: string; revisionCount: number } | null
  notes: Note[]
}

export type QuizQuestion = {
  id: number
  question: string
  answer: string
  hinglish: string | null
  codeExample: string | null
  difficulty: string
  topic: { name: string; slug: string }
}

export type Stats = {
  totalQuestions: number
  learned: number
  revise: number
  bookmark: number
  customCount: number
  notesCount: number
  attempts: {
    id: number
    totalQuestions: number
    correct: number
    timeTakenSec: number
    createdAt: string
  }[]
  bestScore: number
}

export const DIFFICULTY_LABEL: Record<string, string> = {
  EASY: 'Easy',
  MEDIUM: 'Medium',
  HARD: 'Hard',
}
