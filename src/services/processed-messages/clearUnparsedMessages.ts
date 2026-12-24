import { getDb, unparsedMessageParts, unparsedMessages } from '@/lib/db'
import { notInArray } from 'drizzle-orm'

/**
 * Makes the next poll download every unreadable message again. The ones whose
 * attachments are kept stay listed: their mail may be gone from the mailbox.
 */
export function clearUnparsedMessages(): void {
  const db = getDb()
  const kept = db
    .select({ id: unparsedMessageParts.unparsedMessageId })
    .from(unparsedMessageParts)
  db.delete(unparsedMessages).where(notInArray(unparsedMessages.id, kept)).run()
  db.update(unparsedMessages).set({ appVersion: '' }).run()
}
