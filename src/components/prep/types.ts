export type AuthUser = {
  id: number
  name: string
  email: string
  isAdmin?: boolean
}

export type Topic = {
  id: number
  name: string
  description: string
  color: string
  icon: string
  order: number
  category: string
  totalQuestions: number
  mcqCount: number
  learned: number
  revise: number
  due: number
  timesRead?: number
}

export type TopicStats = {
  id: number
  name: string
  color: string
  icon: string
  category?: string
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

export type HighlightNote = {
  id: number
  questionId: number
  field: string
  text: string
  color: string
  createdAt: string
  question: {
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
  explanationHi: string | null
  answerHi: string | null
  diagram: string | null
  memoryHook: string | null
  hint: string | null
  tags: string
  codeExample: string | null
  difficulty: 'EASY' | 'MEDIUM' | 'HARD'
  starRating: number | null
  topic: { id: number; name: string; color: string; icon: string; category?: string }
  progress: ProgressInfo | null
  notes: Note[]
}

// ---------------- MCQ ----------------

export type McqQuestion = {
  id: number
  question: string
  optionA: string
  optionB: string
  optionC: string
  optionD: string
  codeExample: string | null
  difficulty: string
  tags: string
  topic: { id: number; name: string; color: string; icon: string; category: string }
}

export type McqCheckResult = {
  questionId: number
  correct: boolean
  correctIndex: number
  explanation: string | null
  explanationHi: string | null
}

export type McqSubmitResult = {
  attemptId: number
  total: number
  answered: number
  correct: number
  scorePct: number
  timeTakenSec: number
  xpGained: number
  totalXp: number
  level: LevelInfo
  results: {
    questionId: number
    choice: number | null
    correctIndex: number | null
    correct: boolean
    explanation: string | null
    explanationHi: string | null
  }[]
}

export type StudyCard = {
  id: number
  question: string
  answer: string
  explanation: string | null
  explanationHi: string | null
  answerHi: string | null
  diagram: string | null
  memoryHook: string | null
  hint: string | null
  codeExample: string | null
  difficulty: string
  topic: { id: number; name: string; color: string; icon: string }
  progress: ProgressInfo | null
}

export type LevelInfo = {
  level: number
  title: string
  floor: number
  next: number
  progress: number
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
  xp: number
  level: LevelInfo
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
  todayStudySec?: number
  totalStudySec?: number
}

export type GameHistoryItem = {
  id: number
  game: 'CLOZE' | 'MATCH' | 'SPEED' | string
  totalQuestions: number
  correct: number
  timeTakenSec: number
  xpEarned: number
  createdAt: string
}

export type InsightsData = {
  xp: number
  level: LevelInfo
  streak: number
  totalReviews: number
  reviewedToday: number
  heatmap: { date: string; count: number }[]
  forecast: { date: string; count: number }[]
  weakCards: {
    questionId: number
    question: string
    topic: string
    color: string
    wrongCount: number
    box: number
  }[]
  calibration: {
    total: number
    accurate: number
    pct: number
    overconfident: number
    underconfident: number
  } | null
  gamesPlayed: number
  attempts: {
    id: number
    totalQuestions: number
    correct: number
    timeTakenSec: number
    createdAt: string
  }[]
  games: GameHistoryItem[]
  badges: {
    totalReviews: number
    streak: number
    bestDay: number
    topicsCount: number
    questionsCount: number
    notesCount: number
    masteredCount: number
    gamesPlayed: number
    bestMockPct: number
    bestGamePct: number
    explainCount: number
  }
}

export type GameQuestion = {
  id: number
  question: string
  answer: string
  explanation: string | null
  memoryHook: string | null
  hint: string | null
  codeExample: string | null
  difficulty: string
  topic: { name: string }
}

export type ChallengeQuestion = {
  id: number
  question: string
  answer: string
  explanation: string | null
  explanationHi: string | null
  answerHi: string | null
  diagram: string | null
  hint: string | null
  memoryHook: string | null
  difficulty: string
  topic: { id: number; name: string; color: string; icon: string }
}

export type ChallengeInfo = {
  date: string
  total: number
  done: boolean
  score: number | null
  history: { date: string; label: string; score: number | null; total: number }[]
  questions: ChallengeQuestion[]
}
