import { getDb, unparsedMessages } from '@/lib/db'

/** Forgets every unreadable message, so the next poll downloads them again. */
export async function clearUnparsedMessages(): Promise<void> {
  await getDb().delete(unparsedMessages)
}
