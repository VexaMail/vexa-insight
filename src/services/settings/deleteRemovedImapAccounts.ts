import type { getDb } from '@/lib/db'
import { imapAccounts, jobPollEvents, processedMessages } from '@/lib/db'
import type { ImapAccountUpdate } from '@/types/settings'
import { eq } from 'drizzle-orm'

/**
 * Removes stored accounts whose id no longer appears in the payload, after the
 * message records that reference them. Ingested reports stay.
 */
export function deleteRemovedImapAccounts(
  db: ReturnType<typeof getDb>,
  accounts: readonly ImapAccountUpdate[],
  existingIds: ReadonlySet<number>,
): void {
  const idsInPayload = new Set(
    accounts
      .map((account) => account.id)
      .filter((id): id is number => typeof id === 'number' && id > 0),
  )

  for (const id of existingIds) {
    if (!idsInPayload.has(id)) {
      db.delete(jobPollEvents).where(eq(jobPollEvents.imapAccountId, id)).run()
      db.delete(processedMessages)
        .where(eq(processedMessages.imapAccountId, id))
        .run()
      db.delete(imapAccounts).where(eq(imapAccounts.id, id)).run()
    }
  }
}
