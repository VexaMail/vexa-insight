import {
  getDb,
  imapAccounts,
  unparsedMessageParts,
  unparsedMessages,
} from '@/lib/db'
import type { UnreadableMail } from '@/types/ingest'
import { desc, eq, exists } from 'drizzle-orm'

/**
 * The mail that could not be read, newest first. It belongs to no domain, so
 * only administrators may see it.
 */
export function listUnreadableMail(limit = 100): UnreadableMail[] {
  const db = getDb()
  const parts = db
    .select({ id: unparsedMessageParts.id })
    .from(unparsedMessageParts)
    .where(eq(unparsedMessageParts.unparsedMessageId, unparsedMessages.id))
  return db
    .select({
      id: unparsedMessages.id,
      subject: unparsedMessages.subject,
      emailDate: unparsedMessages.emailDate,
      seenAt: unparsedMessages.seenAt,
      accountLabel: imapAccounts.label,
      isKept: exists(parts).mapWith(Boolean),
    })
    .from(unparsedMessages)
    .leftJoin(imapAccounts, eq(unparsedMessages.imapAccountId, imapAccounts.id))
    .orderBy(desc(unparsedMessages.seenAt), desc(unparsedMessages.id))
    .limit(limit)
    .all()
    .map((row) => ({ ...row, seenAt: row.seenAt.toISOString() }))
}
