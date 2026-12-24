import { getDb, pollStatus } from '@/lib/db'
import { eq } from 'drizzle-orm'
import { closeCrashedRun } from './closeCrashedRun'
import { ingestJobGuard } from './ingestJobGuard'
import type { PollStatusDbRow } from './PollStatusDbRow'
import { ROW_ID } from './rowId'
import { STUCK_TIMEOUT_MS } from './stuckTimeoutMs'

/**
 * Auto-repair: a row still "running" without a heartbeat for too long means
 * the ingest process died, so its run is closed as failed and the status is
 * reset. Returns whether it did so.
 */
export function repairStaleRunningStatus(row: PollStatusDbRow): boolean {
  if (!row.isRunning || !row.lastCheck) return false
  // Alive in this process: only its heartbeat is late.
  if (ingestJobGuard.held) return false
  if (Date.now() - row.lastCheck.getTime() <= STUCK_TIMEOUT_MS) return false

  if (row.activeJobRunId !== null) {
    closeCrashedRun(row.activeJobRunId, row.lastCheck)
  }
  getDb()
    .update(pollStatus)
    .set({
      isRunning: false,
      abortRequested: false,
      processingEmails: 0,
      etaMs: 0,
      activeJobRunId: null,
      statusText: null,
    })
    .where(eq(pollStatus.id, ROW_ID))
    .run()
  return true
}
