import {
  getProcessedMessageIdsByMessageIds,
  getUnparsedMessageIds,
} from '@/services/processed-messages'
import type { SeenMessageIds } from '@/types/imap'

/** Which of the messages were processed before, or found to be unreadable. */
export async function lookupSeenMessageIds(
  imapAccountId: number,
  messageIds: string[],
): Promise<SeenMessageIds> {
  return {
    processedIdsSet: await getProcessedMessageIdsByMessageIds(
      imapAccountId,
      messageIds,
    ),
    unparsedIdsSet: await getUnparsedMessageIds(imapAccountId, messageIds),
  }
}
