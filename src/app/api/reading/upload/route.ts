import { NextRequest, NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'

export const dynamic = 'force-dynamic'

const UPLOAD_DIR = path.resolve(process.cwd(), 'public', 'reading-images')
const ALLOWED_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif', '.svg'])
const MAX_BYTES = 10 * 1024 * 1024 // 10 MB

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

    const baseName = path
      .basename(file.name || 'image', rawExt)
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 40) || 'image'

    const fileName = `${Date.now()}-${baseName}${ext}`
    fs.mkdirSync(UPLOAD_DIR, { recursive: true })
    const dest = path.join(UPLOAD_DIR, fileName)
    const buf = Buffer.from(await file.arrayBuffer())
    fs.writeFileSync(dest, buf)

    return NextResponse.json({
      ok: true,
      url: `/reading-images/${fileName}`,
      fileName,
    })
  } catch (err) {
    console.error('reading upload error:', err)
    return NextResponse.json({ error: 'Failed to upload image' }, { status: 500 })
  }
}
