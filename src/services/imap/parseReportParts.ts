import type { AttachmentResult, DownloadedPartsResult } from '@/types/imap'
import {
  findArfPartIds,
  isFeedbackReportStructure,
  parseArfParts,
} from '@/utils/forensic'
import { parseDmarcAttachmentsFromParts } from '@/utils/imap'
import { getReportPartIds } from './getReportPartIds'

/**
 * Reads the reports in a message's downloaded parts: its failure report, or
 * the aggregate and TLS reports among its attachments.
 */
export async function parseReportParts(
  parts: DownloadedPartsResult,
  bodyStructure: unknown,
): Promise<AttachmentResult[]> {
  if (!isFeedbackReportStructure(bodyStructure)) {
    const partIds = getReportPartIds(bodyStructure)
    return parseDmarcAttachmentsFromParts(parts, partIds, bodyStructure)
  }
  const ids = findArfPartIds(bodyStructure)
  const forensicReport = ids === null ? null : parseArfParts(parts, ids)
  if (forensicReport === null) return []
  return [
    { buffer: Buffer.alloc(0), filename: 'feedback-report', forensicReport },
  ]
}
