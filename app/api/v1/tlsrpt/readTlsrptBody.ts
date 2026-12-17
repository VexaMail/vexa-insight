import { MAX_TLS_REPORT_SIZE } from '@/utils/tlsrpt'
import type { NextRequest } from 'next/server'

/**
 * The request body, or null when it is larger than a TLS report may be. The declared length is checked first so an oversized body is refused
 * before it is read.
 */
export async function readTlsrptBody(
  request: NextRequest,
): Promise<Buffer | null> {
  const declared = Number(request.headers.get('content-length') ?? '0')
  if (declared > MAX_TLS_REPORT_SIZE) return null
  const body = Buffer.from(await request.arrayBuffer())
  return body.length > MAX_TLS_REPORT_SIZE ? null : body
}
