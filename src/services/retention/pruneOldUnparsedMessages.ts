import { getDb, unparsedMessages } from '@/lib/db'
import { retentionCutoff } from '@/utils/retention'
import { lt } from 'drizzle-orm'

/**
 * Deletes unreadable mail first seen before the report retention window, with
 * its attachments. None is deleted while the mail can still fall inside the
 * ingestion window, where the next poll would download it again.
 */
export function pruneOldUnparsedMessages(
  now: Date,
  days: number,
  ingestionDaysBack: number,
): number {
  if (days <= 0) return 0
  const cutoff = retentionCutoff(now, Math.max(days, ingestionDaysBack + 1))
  if (cutoff === null) return 0
  return getDb()
    .delete(unparsedMessages)
    .where(lt(unparsedMessages.seenAt, cutoff))
    .run().changes
}
