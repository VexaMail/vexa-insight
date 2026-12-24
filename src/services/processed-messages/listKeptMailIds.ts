import { APP_VERSION } from '@/constants/app'
import { getDb, unparsedMessageParts, unparsedMessages } from '@/lib/db'
import { and, asc, inArray, ne } from 'drizzle-orm'

/**
 * The unreadable messages whose attachments are kept, oldest first. With
 * `untriedOnly`, leaves out the ones this app version already failed to read.
 */
export function listKeptMailIds(untriedOnly: boolean): number[] {
  const db = getDb()
  const kept = db
    .select({ id: unparsedMessageParts.unparsedMessageId })
    .from(unparsedMessageParts)
  return db
    .select({ id: unparsedMessages.id })
    .from(unparsedMessages)
    .where(
      and(
        inArray(unparsedMessages.id, kept),
        untriedOnly ? ne(unparsedMessages.appVersion, APP_VERSION) : undefined,
      ),
    )
    .orderBy(asc(unparsedMessages.id))
    .all()
    .map((row) => row.id)
}
