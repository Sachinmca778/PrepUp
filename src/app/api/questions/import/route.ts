import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSessionUser } from '@/lib/auth'

export const dynamic = 'force-dynamic'

type ParsedQuestion = {
  question: string
  answer: string
  explanation?: string
  memoryHook?: string
  codeExample?: string
  difficulty?: string
}

export function parseImportText(text: string): ParsedQuestion[] {
  const blocks = text
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter(Boolean)

  const out: ParsedQuestion[] = []
  const fieldMap: Record<string, string> = {
    Q: 'question',
    A: 'answer',
    E: 'explanation',
    M: 'memoryHook',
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
          if (cur && cur.question && cur.answer) out.push(cur as ParsedQuestion)
          cur = { question: m[2] }
        } else if (cur) {
          cur[f] = m[2]
        }
        field = f
      } else if (cur && field && raw.trim()) {
        cur[field] = cur[field] ? cur[field] + '\n' + raw : raw
      }
    }
    if (cur && cur.question && cur.answer) out.push(cur as ParsedQuestion)
  }
  return out
}

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser(req)
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    if (!user.isAdmin) {
      return NextResponse.json({ error: 'Only the library owner can import questions' }, { status: 403 })
    }

    const body = await req.json()
    const { text, topicId, newTopicName } = body

    if (!text?.trim()) {
      return NextResponse.json({ error: 'Paste some questions first' }, { status: 400 })
    }

    const parsed = parseImportText(text)
    if (parsed.length === 0) {
      return NextResponse.json(
        { error: 'No valid blocks found. Use Q: and A: prefixes.' },
        { status: 400 }
      )
    }

    // target topic — existing ya naya banao
    let targetTopicId = Number(topicId) || 0
    if (newTopicName?.trim()) {
      const t = await db.topic.create({
        data: { name: newTopicName.trim(), color: 'violet', icon: 'book' },
      })
      targetTopicId = t.id
    }
    if (!targetTopicId) {
      return NextResponse.json({ error: 'Select a topic or enter a new topic name' }, { status: 400 })
    }
    const topic = await db.topic.findUnique({ where: { id: targetTopicId } })
    if (!topic) return NextResponse.json({ error: 'Topic not found' }, { status: 404 })

    let added = 0
    for (const p of parsed) {
      const diff = ['EASY', 'MEDIUM', 'HARD'].includes((p.difficulty ?? '').toUpperCase())
        ? (p.difficulty as string).toUpperCase()
        : 'MEDIUM'
      await db.question.create({
        data: {
          topicId: targetTopicId,
          question: p.question,
          answer: p.answer,
          explanation: p.explanation || null,
          memoryHook: p.memoryHook || null,
          codeExample: p.codeExample || null,
          difficulty: diff,
        },
      })
      added++
    }

    return NextResponse.json({ added, topicId: targetTopicId }, { status: 201 })
  } catch (e) {
    console.error('import error', e)
    return NextResponse.json({ error: 'Import failed' }, { status: 500 })
  }
}
