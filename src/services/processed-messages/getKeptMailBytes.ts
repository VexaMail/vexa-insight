import { getDb, unparsedMessageParts } from '@/lib/db'
import { sql } from 'drizzle-orm'

/** Bytes the attachments of all unreadable mail take up. */
export function getKeptMailBytes(): number {
  const row = getDb()
    .select({
      bytes: sql<number>`coalesce(sum(length(${unparsedMessageParts.content})), 0)`,
    })
    .from(unparsedMessageParts)
    .get()
  return row?.bytes ?? 0
}
