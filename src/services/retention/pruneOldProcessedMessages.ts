import { getDb, processedMessages } from '@/lib/db'
import { retentionCutoff } from '@/utils/retention'
import { lt } from 'drizzle-orm'

/**
 * Deletes processed-message rows older than the retention window. A row is
 * what stops its mail from being read again, so none is deleted while the mail
 * can still fall inside the ingestion window.
 */
export function pruneOldProcessedMessages(
  now: Date,
  days: number,
  ingestionDaysBack: number,
): number {
  if (days <= 0) return 0
  const cutoff = retentionCutoff(now, Math.max(days, ingestionDaysBack + 1))
  if (cutoff === null) return 0
  return getDb()
    .delete(processedMessages)
    .where(lt(processedMessages.processedAt, cutoff))
    .run().changes
}
