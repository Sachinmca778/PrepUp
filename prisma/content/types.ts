export type Difficulty = 'EASY' | 'MEDIUM' | 'HARD'

export interface SeedQuestion {
  question: string
  answer: string
  answerHi?: string
  explanation?: string
  explanationHi?: string
  diagram?: string
  memoryHook?: string
  hint?: string
  tags?: string
  codeExample?: string
  difficulty: Difficulty
}

export interface SeedTopic {
  name: string
  description: string
  color: string
  icon: string
  order: number
  category?: string
  questions: SeedQuestion[]
}

export interface SeedMcqQuestion {
  question: string
  optionA: string
  optionB: string
  optionC: string
  optionD: string
  correctIndex: number
  explanation?: string
  explanationHi?: string
  codeExample?: string
  difficulty: Difficulty
  tags?: string
}
