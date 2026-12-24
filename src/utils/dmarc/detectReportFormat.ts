import type { ReportFileFormat } from '@/types/dmarc'
import { detectUtf16 } from './detectUtf16'
import { isGzipBuffer } from './isGzipBuffer'

/**
 * How a report file is packed, by its first bytes: mail parts can come without
 * a filename or with a misleading one. The extension decides only when the
 * bytes do not.
 */
export function detectReportFormat(
  content: Buffer,
  filename: string,
): ReportFileFormat | null {
  if (isGzipBuffer(content)) return 'gzip'
  if (detectUtf16(content) !== null) return 'xml'
  // trimStart also drops a UTF-8 byte order mark.
  const head = content.subarray(0, 64).toString('utf-8').trimStart()
  if (head.startsWith('PK\u0003\u0004')) return 'zip'
  if (head.startsWith('<')) return 'xml'
  const lower = filename.toLowerCase()
  if (lower.endsWith('.zip')) return 'zip'
  return lower.endsWith('.xml') ? 'xml' : null
}
