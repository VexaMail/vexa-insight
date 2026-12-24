import { getDb, unparsedMessages } from '@/lib/db'
import { eq } from 'drizzle-orm'

/** Drops an unreadable message and its kept attachments. */
export function deleteUnparsedMessage(id: number): void {
  getDb().delete(unparsedMessages).where(eq(unparsedMessages.id, id)).run()
}
