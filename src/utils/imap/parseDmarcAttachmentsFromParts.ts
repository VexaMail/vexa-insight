import type { AttachmentResult, DownloadedPartsResult } from '@/types/imap'
import { MAX_UNCOMPRESSED_SIZE, parseDmarcFileToResult } from '@/utils/dmarc'
import { parseTlsReportFileToResult } from '@/utils/tlsrpt'
import { getFilenameForPartId } from './getFilenameForPartId'

/**
 * Parses downloaded MIME parts into AttachmentResults: a DMARC aggregate
 * report when the part is one, else an SMTP TLS report. Parts that are
 * neither are skipped. All results are held at once, so the parts share the
 * decompressed size limit of one report.
 */
export async function parseDmarcAttachmentsFromParts(
  partsResult: DownloadedPartsResult,
  partIds: string[],
  bodyStructure: unknown,
): Promise<AttachmentResult[]> {
  const valid: AttachmentResult[] = []
  const budget = { remaining: MAX_UNCOMPRESSED_SIZE }
  for (const partId of partIds) {
    const partData = partsResult[partId]
    if (!partData?.content) continue
    const filename =
      getFilenameForPartId(bodyStructure, partId) ??
      partData.meta?.filename ??
      'attachment'
    const result = await parseDmarcFileToResult(
      partData.content,
      filename,
      budget,
    )
    if (result !== null) {
      valid.push({
        partId,
        buffer: partData.content,
        filename,
        parsed: result,
      })
      continue
    }
    const tlsReport = parseTlsReportFileToResult(partData.content)
    if (tlsReport !== null) {
      valid.push({ partId, buffer: partData.content, filename, tlsReport })
    }
  }
  return valid
}
