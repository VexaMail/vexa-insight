import type { CollectedMessage, MessageIngestOutcome } from '@/types/imap'
import { describeMissingParts, hasUnreadableParts } from '@/utils/imap'
import { deferFailedMessage } from './deferFailedMessage'
import { finalizeProcessedMessage } from './finalizeProcessedMessage'
import { ingestMessageAttachments } from './ingestMessageAttachments'
import { recordUnparsedMessage } from './recordUnparsedMessage'

/**
 * Ingests one message's reports and, only when all of them ingested or were
 * already stored, records the message and applies post-processing. A message
 * with an attachment that did not arrive is retried by the next poll, and one
 * with an attachment that cannot be read stays in place on the list of
 * unreadable mail. Must run while the folder's IMAP connection is still open.
 */
export async function ingestCollectedMessage(
  message: CollectedMessage,
): Promise<MessageIngestOutcome> {
  const { attachments, finalize, source, unread } = message
  const outcome = await ingestMessageAttachments(attachments)
  const defer = async (reason: string): Promise<MessageIngestOutcome> => ({
    ...outcome,
    errors: [await deferFailedMessage(finalize, reason)],
  })
  if (outcome.errors.length > 0) return defer(outcome.errors.join('; '))
  if (unread.missingPartIds.length > 0) {
    return defer(describeMissingParts(unread.missingPartIds))
  }

  try {
    if (hasUnreadableParts(unread)) {
      await recordUnparsedMessage(source, unread.unreadable)
    } else {
      await finalizeProcessedMessage(finalize)
    }
  } catch (err: unknown) {
    return defer(err instanceof Error ? err.message : String(err))
  }
  return outcome
}
