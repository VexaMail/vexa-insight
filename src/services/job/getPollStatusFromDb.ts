import { getDb, pollStatus } from '@/lib/db'
import { eq } from 'drizzle-orm'
import { EMPTY_POLL_STATUS_ROW } from './emptyPollStatusRow'
import { getLastSuccessfulRunAt } from './getLastSuccessfulRunAt'
import type { PollStatusRow } from './PollStatusRow'
import { repairStaleRunningStatus } from './repairStaleRunningStatus'
import { ROW_ID } from './rowId'

/**
 * Returns the persisted poll status (isRunning, lastCheck). Ensures the row
 * exists, safely when several callers race to create it.
 */
export async function getPollStatusFromDb(): Promise<PollStatusRow> {
  const db = getDb()
  const row = await db
    .select()
    .from(pollStatus)
    .where(eq(pollStatus.id, ROW_ID))
    .limit(1)
    .then((rows) => rows[0])

  const derivedLastCheck =
    (await getLastSuccessfulRunAt()) ?? row?.lastCheck ?? null

  if (row) {
    if (repairStaleRunningStatus(row)) {
      return { ...EMPTY_POLL_STATUS_ROW, lastCheck: derivedLastCheck }
    }
    return {
      isRunning: row.isRunning,
      lastCheck: derivedLastCheck,
      currentProcessed: row.currentProcessed,
      totalEmails: row.totalEmails,
      processingEmails: row.processingEmails,
      etaMs: row.etaMs,
      abortRequested: row.abortRequested,
      activeJobRunId: row.activeJobRunId,
      statusText: row.statusText ?? null,
    }
  }

  // Two readers can find the row missing at once; the second insert must not
  // fail on the primary key.
  await db
    .insert(pollStatus)
    .values({ id: ROW_ID, ...EMPTY_POLL_STATUS_ROW })
    .onConflictDoNothing({ target: pollStatus.id })
  return { ...EMPTY_POLL_STATUS_ROW, lastCheck: derivedLastCheck }
}
