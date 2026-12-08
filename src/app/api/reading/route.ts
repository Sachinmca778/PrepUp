import { NextRequest, NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'

export const dynamic = 'force-dynamic'

const READING_ROOT = path.resolve(process.cwd(), 'content', 'reading')

export async function GET(req: NextRequest) {
  try {
    const id = req.nextUrl.searchParams.get('id')
    if (!id) {
      const manifestPath = path.join(READING_ROOT, 'manifest.json')
      if (!fs.existsSync(manifestPath)) {
        return NextResponse.json({ phases: [] })
      }
      const raw = fs.readFileSync(manifestPath, 'utf-8')
      return NextResponse.json({ phases: JSON.parse(raw) })
    }

    const resolved = path.resolve(READING_ROOT, id)
    if (!resolved.startsWith(READING_ROOT + path.sep) || !resolved.endsWith('.md')) {
      return NextResponse.json({ error: 'Invalid document path' }, { status: 400 })
    }
    if (!fs.existsSync(resolved)) {
      return NextResponse.json({ error: 'Document not found' }, { status: 404 })
    }

    const content = fs.readFileSync(resolved, 'utf-8')
    return NextResponse.json({ id, content })
  } catch (err) {
    console.error('reading API error:', err)
    return NextResponse.json({ error: 'Failed to load reading content' }, { status: 500 })
  }
}
