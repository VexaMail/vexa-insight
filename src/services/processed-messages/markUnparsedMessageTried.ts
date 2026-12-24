import { APP_VERSION } from '@/constants/app'
import { getDb, unparsedMessages } from '@/lib/db'
import { eq } from 'drizzle-orm'

/** Records that this app version could not read the kept message either. */
export function markUnparsedMessageTried(id: number): void {
  getDb()
    .update(unparsedMessages)
    .set({ appVersion: APP_VERSION })
    .where(eq(unparsedMessages.id, id))
    .run()
}
