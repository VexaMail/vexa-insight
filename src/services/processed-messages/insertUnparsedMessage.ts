import { APP_VERSION } from '@/constants/app'
import { getDb, unparsedMessages } from '@/lib/db'
import type { UnparsedMessageInput } from '@/types/imap'
import { keepUnparsedParts } from './keepUnparsedParts'

/** Remembers that this app version could not read the message, and keeps it. */
export function insertUnparsedMessage(message: UnparsedMessageInput): void {
  const details = {
    appVersion: APP_VERSION,
    subject: message.subject ?? null,
    emailDate: message.emailDate ?? null,
    bodyStructure: JSON.stringify(message.bodyStructure),
  }
  const row = getDb()
    .insert(unparsedMessages)
    .values({
      imapAccountId: message.imapAccountId,
      messageId: message.messageId,
      seenAt: new Date(),
      ...details,
    })
    .onConflictDoUpdate({
      target: [unparsedMessages.imapAccountId, unparsedMessages.messageId],
      set: details,
    })
    .returning({ id: unparsedMessages.id })
    .get()
  keepUnparsedParts(row.id, message.parts)
}
