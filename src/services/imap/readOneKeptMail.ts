import {
  deleteUnparsedMessage,
  getKeptMail,
  insertProcessedMessage,
  markUnparsedMessageTried,
} from '@/services/processed-messages'
import type { MessageIngestOutcome } from '@/types/imap'
import { hasUnreadableParts, tagAttachmentSourceMessageId } from '@/utils/imap'
import { findUnreadParts } from './findUnreadParts'
import { ingestMessageAttachments } from './ingestMessageAttachments'
import { parseReportParts } from './parseReportParts'

/**
 * Tries to read one kept message with this app version. Once its reports are
 * stored it counts as processed, so the next poll files the mail as usual; a
 * failed ingest leaves it kept for another try, and so do attachments that are
 * still unreadable. Null when nothing more could be read.
 */
export async function readOneKeptMail(
  id: number,
  jobRunId?: number,
): Promise<MessageIngestOutcome | null> {
  const mail = getKeptMail(id)
  if (mail === null) return null
  const attachments = await parseReportParts(mail.parts, mail.bodyStructure)
  if (attachments.length === 0) {
    markUnparsedMessageTried(id)
    return null
  }
  tagAttachmentSourceMessageId(attachments, mail.messageId)
  const outcome = await ingestMessageAttachments(attachments)
  if (outcome.errors.length > 0) return outcome
  const unread = findUnreadParts(mail.bodyStructure, mail.parts, attachments)
  if (hasUnreadableParts(unread)) {
    markUnparsedMessageTried(id)
    return outcome.ingested > 0 ? outcome : null
  }
  await insertProcessedMessage(mail.imapAccountId, mail.messageId, jobRunId)
  deleteUnparsedMessage(id)
  return outcome
}
