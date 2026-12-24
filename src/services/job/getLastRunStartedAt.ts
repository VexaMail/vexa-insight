import { getDb, jobRuns } from '@/lib/db'
import { desc } from 'drizzle-orm'

/** When the newest ingest run started, whatever its outcome or trigger. */
export async function getLastRunStartedAt(): Promise<Date | null> {
  const rows = await getDb()
    .select({ runAt: jobRuns.runAt })
    .from(jobRuns)
    .orderBy(desc(jobRuns.runAt))
    .limit(1)
  return rows[0]?.runAt ?? null
}
