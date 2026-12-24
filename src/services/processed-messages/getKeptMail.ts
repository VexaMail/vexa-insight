import { getDb, unparsedMessageParts, unparsedMessages } from '@/lib/db'
import type { KeptMail } from '@/types/imap'
import { eq } from 'drizzle-orm'

/** One unreadable message with its attachments; null when it is gone. */
export function getKeptMail(id: number): KeptMail | null {
  const db = getDb()
  const row = db
    .select()
    .from(unparsedMessages)
    .where(eq(unparsedMessages.id, id))
    .get()
  if (!row) return null
  const parts = db
    .select({
      partId: unparsedMessageParts.partId,
      content: unparsedMessageParts.content,
    })
    .from(unparsedMessageParts)
    .where(eq(unparsedMessageParts.unparsedMessageId, id))
    .all()
  return {
    id,
    imapAccountId: row.imapAccountId,
    messageId: row.messageId,
    bodyStructure: JSON.parse(row.bodyStructure ?? 'null') as unknown,
    parts: Object.fromEntries(
      parts.map(({ partId, content }) => [partId, { content }]),
    ),
  }
}
