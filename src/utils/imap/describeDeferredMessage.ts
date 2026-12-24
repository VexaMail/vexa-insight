import type { FinalizeProcessedMessageInput } from '@/types/imap'

/** The per-poll error line for a message left in its mailbox for a retry. */
export function describeDeferredMessage(
  message: Pick<
    FinalizeProcessedMessageInput,
    'folder' | 'messageId' | 'uidStr'
  >,
  reason: string,
): string {
  return `message ${message.messageId} (uid ${message.uidStr} in ${message.folder}) left in place for the next poll: ${reason}`
}
