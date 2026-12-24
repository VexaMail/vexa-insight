import type { IngestionHealth, IngestionHealthInput } from '@/types/dashboard'
import { computeNextScheduledRun } from '@/utils/dates'
import { ingestionState } from './ingestionState'
import { lastRunFacts } from './lastRunFacts'
import { latestMs } from './latestMs'
import { recentRunErrors } from './recentRunErrors'

/** Folds scheduler config, poll status and the latest job runs into one view. */
export function buildIngestionHealth(
  input: IngestionHealthInput,
): IngestionHealth {
  const scheduled = input.hasImapAccount && input.intervalMinutes >= 1
  return {
    ...lastRunFacts(input.latestRun),
    state: ingestionState(input),
    intervalMinutes: scheduled ? input.intervalMinutes : null,
    previousRunProcessed: input.previousRun?.processed ?? null,
    lastSuccessAtMs: input.lastSuccessAtMs,
    lastSuccessfulRunAtMs: input.lastSuccessfulRunAtMs,
    nextRunAtMs: scheduled
      ? computeNextScheduledRun(
          new Date(input.nowMs),
          input.intervalMinutes,
          input.latestRun?.runAt ?? null,
        ).getTime()
      : null,
    mailboxFreshAtMs: latestMs(input.lastSuccessAtMs, input.newestIngestedAtMs),
    lastRunDurationMs: input.latestRun?.durationMs ?? null,
    mailboxCount: input.mailboxCount,
    recentErrorCount: recentRunErrors(input.recentRuns, input.nowMs),
    newestReportDay: input.newestReportDay,
  }
}
