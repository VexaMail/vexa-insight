import type { TlsReport } from '@/types/tlsrpt'
import { extractTlsJsonFromBuffer } from './extractTlsJsonFromBuffer'
import { MAX_TLS_REPORT_SIZE } from './maxTlsReportSize'
import { parseTlsReportJson } from './parseTlsReportJson'

/**
 * Parses a TLS report attachment (gzip or plain JSON); null when it is over the
 * size limit or not a valid TLS report.
 */
export function parseTlsReportFileToResult(buffer: Buffer): TlsReport | null {
  if (buffer.length > MAX_TLS_REPORT_SIZE) return null
  const json = extractTlsJsonFromBuffer(buffer)
  if (json === null) return null
  try {
    return parseTlsReportJson(json)
  } catch {
    return null
  }
}
