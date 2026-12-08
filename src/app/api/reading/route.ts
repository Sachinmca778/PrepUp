import { NextRequest, NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'
import { db } from '@/lib/db'
import { getSessionUser } from '@/lib/auth'

export const dynamic = 'force-dynamic'

const READING_ROOT = path.resolve(process.cwd(), 'content', 'reading')
const DOC_KEY_PREFIX = 'reading_doc:'

function isReadOnlyFsError(err: unknown): boolean {
  const code = (err as NodeJS.ErrnoException | undefined)?.code
  return code === 'EROFS' || code === 'EACCES' || code === 'EPERM'
}

export async function GET(req: NextRequest) {
  try {
    const q = req.nextUrl.searchParams.get('q')?.trim()
    if (q && q.length >= 2) {
      const manifestPath = path.join(READING_ROOT, 'manifest.json')
      if (!fs.existsSync(manifestPath)) {
        return NextResponse.json({ query: q, matches: [] })
      }
      const phases = JSON.parse(fs.readFileSync(manifestPath, 'utf-8')) as {
        topics: { docs: { id: string }[] }[]
      }[]
      const user = await getSessionUser(req).catch(() => null)
      const overrideMap = new Map<string, string>()
      if (user) {
        const overrides = await db.setting
          .findMany({
            where: { userId: user.id, key: { startsWith: DOC_KEY_PREFIX } },
            select: { key: true, value: true },
          })
          .catch(() => [])
        for (const o of overrides) {
          overrideMap.set(o.key.slice(DOC_KEY_PREFIX.length), o.value)
        }
      }

      const qLower = q.toLowerCase()
      const matches: { id: string; count: number; snippet: string }[] = []

      for (const ph of phases) {
        for (const tp of ph.topics) {
          for (const d of tp.docs) {
            const overrideText = overrideMap.get(d.id)
            let text: string | undefined = overrideText
            if (text === undefined) {
              const resolved = path.resolve(READING_ROOT, d.id)
              if (!resolved.startsWith(READING_ROOT + path.sep) || !fs.existsSync(resolved)) continue
              text = fs.readFileSync(resolved, 'utf-8')
            }
            const lower = text.toLowerCase()
            const firstIdx = lower.indexOf(qLower)
            if (firstIdx === -1) continue

            let count = 0
            let pos = firstIdx
            while (pos !== -1) {
              count++
              pos = lower.indexOf(qLower, pos + qLower.length)
            }
            const start = Math.max(0, firstIdx - 35)
            const end = Math.min(text.length, firstIdx + q.length + 55)
            const snippet =
              (start > 0 ? '…' : '') +
              text.slice(start, end).replace(/\s+/g, ' ').trim() +
              (end < text.length ? '…' : '')
            matches.push({ id: d.id, count, snippet })
          }
        }
      }
      return NextResponse.json({ query: q, matches })
    }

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

    const user = await getSessionUser(req).catch(() => null)
    if (user) {
      const override = await db.setting
        .findUnique({
          where: { userId_key: { userId: user.id, key: `${DOC_KEY_PREFIX}${id}` } },
          select: { value: true },
        })
        .catch(() => null)
      if (override) {
        return NextResponse.json({ id, content: override.value, source: 'db' })
      }
    }

    const content = fs.readFileSync(resolved, 'utf-8')
    return NextResponse.json({ id, content, source: 'fs' })
  } catch (err) {
    console.error('reading API error:', err)
    return NextResponse.json({ error: 'Failed to load reading content' }, { status: 500 })
  }
}

export async function PUT(req: NextRequest) {
  try {
    const rawBody = await req.text()
    let body: { id?: unknown; content?: unknown }
    try {
      body = JSON.parse(rawBody) as { id?: unknown; content?: unknown }
    } catch (parseErr) {
      const msg = parseErr instanceof Error ? parseErr.message : String(parseErr)
      return NextResponse.json({ error: `Invalid request body: ${msg}` }, { status: 400 })
    }
    const id = typeof body.id === 'string' ? body.id : ''
    const content = typeof body.content === 'string' ? body.content : null
    if (!id || content === null) {
      return NextResponse.json({ error: 'Missing id or content' }, { status: 400 })
    }

    const resolved = path.resolve(READING_ROOT, id)
    if (!resolved.startsWith(READING_ROOT + path.sep) || !resolved.endsWith('.md')) {
      return NextResponse.json({ error: 'Invalid document path' }, { status: 400 })
    }
    if (!fs.existsSync(resolved)) {
      return NextResponse.json({ error: 'Document not found' }, { status: 404 })
    }

    const sizeBytes = Buffer.byteLength(content, 'utf-8')

    // Try writing to local filesystem first; on read-only serverless (e.g. Vercel /var/task), persist per-user in DB
    try {
      fs.writeFileSync(resolved, content, 'utf-8')

      // Update sizeBytes in manifest.json
      const manifestPath = path.join(READING_ROOT, 'manifest.json')
      if (fs.existsSync(manifestPath)) {
        try {
          const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8')) as {
            topics: { docs: { id: string; sizeBytes: number }[] }[]
          }[]
          let changed = false
          for (const ph of manifest) {
            for (const tp of ph.topics) {
              for (const d of tp.docs) {
                if (d.id === id) {
                  d.sizeBytes = sizeBytes
                  changed = true
                }
              }
            }
          }
          if (changed) {
            fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n', 'utf-8')
          }
        } catch {
          /* ignore manifest sync error */
        }
      }

      return NextResponse.json({ ok: true, id, sizeBytes, storage: 'fs' })
    } catch (fsErr) {
      if (!isReadOnlyFsError(fsErr)) {
        throw fsErr
      }
      const user = await getSessionUser(req)
      if (!user) {
        return NextResponse.json({ error: 'Please log in to save edits' }, { status: 401 })
      }
      await db.setting.upsert({
        where: { userId_key: { userId: user.id, key: `${DOC_KEY_PREFIX}${id}` } },
        update: { value: content },
        create: { userId: user.id, key: `${DOC_KEY_PREFIX}${id}`, value: content },
      })
      return NextResponse.json({ ok: true, id, sizeBytes, storage: 'db' })
    }
  } catch (err) {
    console.error('reading PUT error:', err)
    const detail = err instanceof Error ? err.message : String(err)
    return NextResponse.json({ error: `Failed to save reading content: ${detail}` }, { status: 500 })
  }
}
