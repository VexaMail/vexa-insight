import { canSeeMailboxActivity } from '@/services/auth'
import { getConfig } from '@/services/config'
import { checkIngestFreshness } from '@/services/health'
import type { IngestHealth } from '@/types/ingest'
import { computeNextScheduledRun } from '@/utils/dates'
import { queryMailboxHealth } from './queryMailboxHealth'
import { queryReportFreshness } from './queryReportFreshness'
import { queryRunHealth } from './queryRunHealth'

/**
 * Scheduler, mailboxes, processing and data freshness read separately, so
 * an idle engine with a broken mailbox or stale data cannot pass as healthy.
 */
export async function getIngestHealth(
  isRunning: boolean,
  now: Date = new Date(),
): Promise<IngestHealth> {
  const intervalMinutes = getConfig().ingestionIntervalMinutes
  const [scheduler, runs, mailboxes, reports, showErrors] = await Promise.all([
    checkIngestFreshness(now),
    queryRunHealth(now),
    queryMailboxHealth(),
    queryReportFreshness(),
    canSeeMailboxActivity(),
  ])

  return {
    now,
    intervalMinutes,
    scheduler,
    nextRunAt:
      scheduler === 'idle'
        ? null
        : computeNextScheduledRun(now, intervalMinutes, runs.lastRunAt),
    isRunning,
    runs: showErrors ? runs : { ...runs, lastErrorSummary: null },
    mailboxes: showErrors
      ? mailboxes
      : mailboxes.map((mailbox) => ({ ...mailbox, lastError: null })),
    reports,
  }
}
