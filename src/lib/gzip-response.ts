import { gzipSync } from 'zlib'

/**
 * Wrap a text payload (JSON / CSV) in a gzip Response when the client
 * accepts gzip.
 *
 * Why: large API bodies (e.g. the ~3 MB question bank) can choke reverse
 * proxies / preview tunnels, killing every request multiplexed on the same
 * connection. Gzip shrinks them ~70% (3.2 MB → ~0.9 MB) so they pass
 * through cleanly. Browsers and fetch() decompress transparently, so no
 * client-side changes are needed.
 */
export function gzipTextResponse(
  req: Request,
  body: string,
  contentType: string,
  extraHeaders?: Record<string, string>
): Response {
  const headers = new Headers(extraHeaders)
  headers.set('Content-Type', contentType)
  headers.set('Vary', 'Accept-Encoding')

  const accept = req.headers.get('accept-encoding') ?? ''
  if (accept.includes('gzip')) {
    const gz = gzipSync(body, { level: 6 })
    headers.set('Content-Encoding', 'gzip')
    return new Response(new Uint8Array(gz), { status: 200, headers })
  }

  return new Response(body, { status: 200, headers })
}
