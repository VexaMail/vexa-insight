import { getDb, jobPollEvents } from '@/lib/db'
import { retentionCutoff } from '@/utils/retention'
import { lt } from 'drizzle-orm'

/** Deletes job poll events older than the retention window. */
export function pruneOldPollEvents(now: Date, days: number): number {
  const cutoff = retentionCutoff(now, days)
  if (cutoff === null) return 0
  return getDb()
    .delete(jobPollEvents)
    .where(lt(jobPollEvents.createdAt, cutoff))
    .run().changes
}
