import { MAX_TLS_REPORT_SIZE } from '@/utils/tlsrpt'
import type { NextRequest } from 'next/server'

/**
 * The request body, or null when it is larger than a TLS report may be. The
 * declared length refuses most oversized bodies unread; a chunked one declares
 * none, so reading also stops at the limit.
 */
export async function readTlsrptBody(
  request: NextRequest,
): Promise<Buffer | null> {
  const declared = Number(request.headers.get('content-length') ?? '0')
  if (declared > MAX_TLS_REPORT_SIZE) return null
  const chunks: Uint8Array[] = []
  let size = 0
  for await (const chunk of request.body ?? []) {
    size += chunk.byteLength
    // Returning early also cancels the stream.
    if (size > MAX_TLS_REPORT_SIZE) return null
    chunks.push(chunk)
  }
  return Buffer.concat(chunks)
}
