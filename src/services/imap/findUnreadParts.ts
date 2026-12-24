import type {
  AttachmentResult,
  DownloadedPartsResult,
  UnreadParts,
} from '@/types/imap'
import { isFeedbackReportStructure } from '@/utils/forensic'
import { chooseDmarcParts, findMissingPartIds } from '@/utils/imap'
import { getReportPartIds } from './getReportPartIds'

/**
 * The report attachments of a message that did not end up in `attachments`,
 * so it is not filed as processed while some of them are still unread. The
 * parts of a failure report make one report, which is read or not as a whole.
 */
export function findUnreadParts(
  bodyStructure: unknown,
  parts: DownloadedPartsResult,
  attachments: readonly AttachmentResult[],
): UnreadParts {
  const partIds = getReportPartIds(bodyStructure)
  const missingPartIds = findMissingPartIds(parts, partIds)
  if (isFeedbackReportStructure(bodyStructure)) {
    return { missingPartIds, unreadable: {}, skippedPartIds: [] }
  }
  const read = new Set(attachments.map((attachment) => attachment.partId))
  const unreadable = partIds.filter(
    (id) => !read.has(id) && !missingPartIds.includes(id),
  )
  return {
    missingPartIds,
    unreadable: Object.fromEntries(unreadable.map((id) => [id, parts[id]])),
    skippedPartIds: chooseDmarcParts(bodyStructure).skippedPartIds,
  }
}
