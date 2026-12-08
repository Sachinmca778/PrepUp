import { NextRequest, NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'
import { db } from '@/lib/db'
import { getSessionUser } from '@/lib/auth'

export const dynamic = 'force-dynamic'

const UPLOAD_DIR = path.resolve(process.cwd(), 'public', 'reading-images')
const IMG_KEY_PREFIX = 'reading_img:'
const ALLOWED_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif', '.svg'])
const MAX_BYTES = 10 * 1024 * 1024 // 10 MB

const EXT_TO_MIME: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
}

function isReadOnlyFsError(err: unknown): boolean {
  const code = (err as NodeJS.ErrnoException | undefined)?.code
  return code === 'EROFS' || code === 'EACCES' || code === 'EPERM'
}

export async function GET(req: NextRequest) {
  try {
    const name = req.nextUrl.searchParams.get('name')?.trim()
    if (!name || name.includes('/') || name.includes('..')) {
      return NextResponse.json({ error: 'Invalid image name' }, { status: 400 })
    }

    const diskPath = path.join(UPLOAD_DIR, name)
    if (diskPath.startsWith(UPLOAD_DIR + path.sep) && fs.existsSync(diskPath)) {
      const ext = path.extname(name).toLowerCase()
      const buf = fs.readFileSync(diskPath)
      return new NextResponse(buf, {
        headers: {
          'Content-Type': EXT_TO_MIME[ext] ?? 'application/octet-stream',
          'Cache-Control': 'public, max-age=31536000, immutable',
        },
      })
    }

    const row = await db.setting.findFirst({
      where: { key: `${IMG_KEY_PREFIX}${name}` },
      select: { value: true },
    })
    if (!row) {
      return NextResponse.json({ error: 'Image not found' }, { status: 404 })
    }

    const match = row.value.match(/^data:([^;]+);base64,(.+)$/)
    if (!match) {
      return NextResponse.json({ error: 'Corrupt image data' }, { status: 500 })
    }
    const buf = Buffer.from(match[2], 'base64')
    return new NextResponse(buf, {
      headers: {
        'Content-Type': match[1],
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    })
  } catch (err) {
    console.error('reading image GET error:', err)
    return NextResponse.json({ error: 'Failed to load image' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const form = await req.formData()
    const file = form.get('file')
    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: 'No image file provided' }, { status: 400 })
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json({ error: 'Image too large (max 10 MB)' }, { status: 400 })
    }

    const rawExt = path.extname(file.name || '').toLowerCase()
    const mimeExt =
      file.type === 'image/png'
        ? '.png'
        : file.type === 'image/jpeg'
          ? '.jpg'
          : file.type === 'image/webp'
            ? '.webp'
            : file.type === 'image/gif'
              ? '.gif'
              : file.type === 'image/svg+xml'
                ? '.svg'
                : ''
    const ext = ALLOWED_EXTS.has(rawExt) ? rawExt : ALLOWED_EXTS.has(mimeExt) ? mimeExt : ''
    if (!ext) {
      return NextResponse.json({ error: 'Unsupported image format' }, { status: 400 })
    }

    const baseName =
      path
        .basename(file.name || 'image', rawExt)
        .toLowerCase()
        .replace(/[^a-z0-9-_]+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 40) || 'image'

    const fileName = `${Date.now()}-${baseName}${ext}`
    const buf = Buffer.from(await file.arrayBuffer())

    try {
      fs.mkdirSync(UPLOAD_DIR, { recursive: true })
      const dest = path.join(UPLOAD_DIR, fileName)
      fs.writeFileSync(dest, buf)
      return NextResponse.json({
        ok: true,
        url: `/reading-images/${fileName}`,
        fileName,
        storage: 'fs',
      })
    } catch (fsErr) {
      if (!isReadOnlyFsError(fsErr)) {
        throw fsErr
      }
      const user = await getSessionUser(req)
      if (!user) {
        return NextResponse.json({ error: 'Please log in to upload images' }, { status: 401 })
      }
      const mime = EXT_TO_MIME[ext] ?? 'image/png'
      const dataUrl = `data:${mime};base64,${buf.toString('base64')}`
      await db.setting.upsert({
        where: { userId_key: { userId: user.id, key: `${IMG_KEY_PREFIX}${fileName}` } },
        update: { value: dataUrl },
        create: { userId: user.id, key: `${IMG_KEY_PREFIX}${fileName}`, value: dataUrl },
      })
      return NextResponse.json({
        ok: true,
        url: `/api/reading/upload?name=${encodeURIComponent(fileName)}`,
        fileName,
        storage: 'db',
      })
    }
  } catch (err) {
    console.error('reading upload error:', err)
    const detail = err instanceof Error ? err.message : String(err)
    return NextResponse.json({ error: `Failed to upload image: ${detail}` }, { status: 500 })
  }
}
