import { APP_VERSION } from '@/constants/app'
import { getDb, unparsedMessages } from '@/lib/db'

/** Remembers that this app version could not read the message. */
export async function insertUnparsedMessage(
  imapAccountId: number,
  messageId: string,
): Promise<void> {
  const seen = { appVersion: APP_VERSION, seenAt: new Date() }
  await getDb()
    .insert(unparsedMessages)
    .values({ imapAccountId, messageId, ...seen })
    .onConflictDoUpdate({
      target: [unparsedMessages.imapAccountId, unparsedMessages.messageId],
      set: seen,
    })
}
