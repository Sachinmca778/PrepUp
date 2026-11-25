export type Topic = {
  id: number
  name: string
  description: string
  color: string
  icon: string
  order: number
  totalQuestions: number
  learned: number
  revise: number
  due: number
}

export type TopicStats = {
  id: number
  name: string
  color: string
  icon: string
  total: number
  learned: number
  revise: number
  due: number
  wrong: number
}

export type Note = {
  id: number
  questionId: number
  content: string
  createdAt: string
  question: {
    id: number
    question: string
    topic: { id: number; name: string; color: string }
  }
}

export type ProgressInfo = {
  status: string
  box: number
  nextReviewAt: string | null
  lastReviewedAt?: string | null
  revisionCount: number
  correctCount: number
  wrongCount: number
}

export type Question = {
  id: number
  question: string
  answer: string
  explanation: string | null
  codeExample: string | null
  difficulty: 'EASY' | 'MEDIUM' | 'HARD'
  topic: { id: number; name: string; color: string; icon: string }
  progress: ProgressInfo | null
  notes: Note[]
}

export type StudyCard = {
  id: number
  question: string
  answer: string
  explanation: string | null
  codeExample: string | null
  difficulty: string
  topic: { id: number; name: string; color: string; icon: string }
  progress: ProgressInfo | null
}

export type Stats = {
  totalQuestions: number
  learned: number
  revise: number
  bookmark: number
  notesCount: number
  dueToday: number
  freshCount: number
  reviewedToday: number
  dailyGoal: number
  streak: number
  bestScore: number
  attempts: {
    id: number
    totalQuestions: number
    correct: number
    timeTakenSec: number
    createdAt: string
  }[]
  topics: TopicStats[]
  weakTopics: { name: string; color: string; wrong: number; revise: number; total: number }[]
  last7: { date: string; reviewed: number }[]
}
