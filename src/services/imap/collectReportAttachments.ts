import type { CollectedMessage, CollectReportInput } from '@/types/imap'
import { isFeedbackReportStructure } from '@/utils/forensic'
import {
  assertPartsDownloaded,
  buildCollectedMessage,
  chooseDmarcParts,
  tagAttachmentSourceMessageId,
} from '@/utils/imap'
import { findUnreadParts } from './findUnreadParts'
import { getReportPartIds } from './getReportPartIds'
import { notifyProgress } from './notifyProgress'
import { parseReportParts } from './parseReportParts'
import { recordUnparsedMessage } from './recordUnparsedMessage'

/**
 * Downloads and reads the reports in one message. The message is not
 * finalized here: that waits until its reports have ingested.
 */
export async function collectReportAttachments(
  input: CollectReportInput,
): Promise<CollectedMessage | null> {
  const { account, bodyStructure, client, options, summary, uidStr } = input
  const partIds = getReportPartIds(bodyStructure)
  // Attachments too large to download still make it a report mail to list.
  const isReport =
    partIds.length > 0 ||
    isFeedbackReportStructure(bodyStructure) ||
    chooseDmarcParts(bodyStructure).skippedPartIds.length > 0
  if (!isReport) return null

  await notifyProgress(options, {
    accountId: account.id,
    emailDate: summary.emailDate,
    subject: summary.subject,
    uid: uidStr,
    step: 'downloading',
  })

  const parts =
    partIds.length === 0
      ? {}
      : await client.downloadMany(uidStr, partIds, { uid: true })
  const attachments = await parseReportParts(parts, bodyStructure)
  if (attachments.length === 0) {
    assertPartsDownloaded(parts, partIds)
    await recordUnparsedMessage(input, parts)
    return null
  }

  tagAttachmentSourceMessageId(attachments, summary.messageId)
  return buildCollectedMessage(
    input,
    attachments,
    findUnreadParts(bodyStructure, parts, attachments),
  )
}
