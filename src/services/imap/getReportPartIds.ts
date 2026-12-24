import { findArfPartIds, isFeedbackReportStructure } from '@/utils/forensic'
import { getDmarcCandidatePartIds } from '@/utils/imap'

/**
 * The MIME parts to download from a message: the ARF parts when its structure
 * is a failure report, else the candidate attachments.
 */
export function getReportPartIds(bodyStructure: unknown): string[] {
  if (!isFeedbackReportStructure(bodyStructure)) {
    return getDmarcCandidatePartIds(bodyStructure)
  }
  const ids = findArfPartIds(bodyStructure)
  return [ids?.feedbackPartId, ids?.headersPartId].filter(
    (id): id is string => typeof id === 'string',
  )
}
