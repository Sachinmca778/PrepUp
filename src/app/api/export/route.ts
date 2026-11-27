import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { gzipTextResponse } from '@/lib/gzip-response'

export const dynamic = 'force-dynamic'

function csvCell(value: string | null | undefined): string {
  const v = (value ?? '').replace(/\r?\n/g, ' ').replace(/"/g, '""')
  return `"${v}"`
}

// GET — Anki-friendly CSV export of the whole bank
// Columns: Front, Back, Explanation, Hint, Memory hook, Tags, Topic, Difficulty, Box
export async function GET(req: NextRequest) {
  try {
    const rows = await db.question.findMany({
      orderBy: [{ topicId: 'asc' }, { id: 'asc' }],
      include: {
        topic: { select: { name: true } },
        progress: { select: { box: true } },
      },
    })

    const header =
      'Front,Back,Explanation,Hint,Memory hook,Tags,Topic,Difficulty,Box'
    const lines = rows.map((q) =>
      [
        csvCell(q.question),
        csvCell(q.answer),
        csvCell(q.explanation),
        csvCell(q.hint),
        csvCell(q.memoryHook),
        csvCell(q.tags),
        csvCell(q.topic.name),
        csvCell(q.difficulty),
        csvCell(q.progress ? String(q.progress.box) : '0'),
      ].join(',')
    )
    const csv = '\uFEFF' + [header, ...lines].join('\r\n') // BOM so Excel opens it cleanly

    // Gzipped: the full-bank CSV is multi-MB; gzip keeps it well under
    // proxy response limits. Browsers decompress on download automatically.
    return gzipTextResponse(req, csv, 'text/csv; charset=utf-8', {
      'Content-Disposition': `attachment; filename="preppup-anki-${new Date().toISOString().slice(0, 10)}.csv"`,
    })
  } catch (e) {
    console.error('export error', e)
    return NextResponse.json({ error: 'Failed to export' }, { status: 500 })
  }
}
