import { getDb, jobRuns } from '@/lib/db'
import { and, desc, eq, isNotNull } from 'drizzle-orm'

/**
 * When the most recent successful ingest run started, if any. A run opens as
 * successful, so only one that has completed counts.
 */
export async function getLastSuccessfulRunAt(): Promise<Date | null> {
  const rows = await getDb()
    .select({ runAt: jobRuns.runAt })
    .from(jobRuns)
    .where(and(eq(jobRuns.success, true), isNotNull(jobRuns.completedAt)))
    .orderBy(desc(jobRuns.runAt))
    .limit(1)
  return rows[0]?.runAt ?? null
}
