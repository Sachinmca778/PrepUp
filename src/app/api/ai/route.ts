import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSessionUser } from '@/lib/auth'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

type Action = 'explain' | 'mnemonic' | 'analogy' | 'example'

const ACTIONS: Record<
  Action,
  { label: string; system: string; build: (q: string, a: string) => string }
> = {
  explain: {
    label: 'Explain simply',
    system:
      'You are a friendly tutor. Explain answers so simply that anyone can understand and remember them. Never use more than 90 words. Plain text only, no markdown.',
    build: (q, a) =>
      `Explain this interview answer in very simple words (like explaining to a friend):\n\nQ: ${q}\n\nA: ${a}`,
  },
  mnemonic: {
    label: 'Memory hook',
    system:
      'You create clever memory hooks and mnemonics. Give ONE short memorable trick (max 25 words) — an acronym, rhyme, image or story that locks the answer into memory. Plain text only, no markdown.',
    build: (q, a) =>
      `Give one short memory hook / mnemonic for remembering this answer:\n\nQ: ${q}\n\nA: ${a}`,
  },
  analogy: {
    label: 'Real-life analogy',
    system:
      'You explain technical concepts using vivid real-life analogies. Give ONE analogy (max 80 words) that maps the concept to everyday life. Plain text only, no markdown.',
    build: (q, a) =>
      `Give one real-life analogy that makes this concept click:\n\nQ: ${q}\n\nA: ${a}`,
  },
  example: {
    label: 'Mini example',
    system:
      'You are a senior engineer. Give ONE tiny concrete example or code snippet (max 15 lines) that demonstrates the concept. Plain text only, no markdown.',
    build: (q, a) =>
      `Give one tiny concrete example that demonstrates this:\n\nQ: ${q}\n\nA: ${a}`,
  },
}

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser(req)
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    if (!user.isAdmin) {
      return NextResponse.json({ error: 'AI tools are available to the library owner' }, { status: 403 })
    }

    const { questionId, action } = await req.json()
    const act = ACTIONS[action as Action]
    if (!act) return NextResponse.json({ error: 'Unknown action' }, { status: 400 })

    const question = await db.question.findUnique({
      where: { id: Number(questionId) },
    })
    if (!question) return NextResponse.json({ error: 'Question not found' }, { status: 404 })

    const { default: ZAI } = await import('z-ai-web-dev-sdk')
    const zai = await ZAI.create()
    const completion = await zai.chat.completions.create({
      messages: [
        { role: 'assistant', content: act.system },
        { role: 'user', content: act.build(question.question, question.answer) },
      ],
      stream: false,
      thinking: { type: 'disabled' },
    })

    const text = completion.choices?.[0]?.message?.content?.trim()
    if (!text) return NextResponse.json({ error: 'No response from AI' }, { status: 502 })

    return NextResponse.json({ ok: true, action, label: act.label, text })
  } catch (e) {
    console.error('ai route error', e)
    return NextResponse.json({ error: 'AI request failed' }, { status: 500 })
  }
}
