import { NextResponse } from 'next/server'

/**
 * Return response for large text payloads (JSON / CSV).
 * Next.js automatically handles gzip/brotli compression for clients
 * that send Accept-Encoding headers.
 */
export function gzipTextResponse(
  _req: Request,
  body: string,
  contentType: string,
  extraHeaders?: Record<string, string>
): Response {
  const headers = new Headers(extraHeaders)
  headers.set('Content-Type', contentType)
  return new Response(body, { status: 200, headers })
}
