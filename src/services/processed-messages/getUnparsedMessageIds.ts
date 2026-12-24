import { APP_VERSION } from '@/constants/app'
import { getDb, unparsedMessages } from '@/lib/db'
import { and, eq, inArray } from 'drizzle-orm'

/** The given Message-IDs that this app version already failed to read. */
export async function getUnparsedMessageIds(
  imapAccountId: number,
  messageIds: string[],
): Promise<Set<string>> {
  if (messageIds.length === 0) return new Set()

  const rows = await getDb()
    .select({ messageId: unparsedMessages.messageId })
    .from(unparsedMessages)
    .where(
      and(
        eq(unparsedMessages.imapAccountId, imapAccountId),
        eq(unparsedMessages.appVersion, APP_VERSION),
        inArray(unparsedMessages.messageId, messageIds),
      ),
    )

  return new Set(rows.map((r) => r.messageId))
}
