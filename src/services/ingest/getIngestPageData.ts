import { INGEST_ACTIVITY_DAYS } from '@/constants/ingest'
import { getIngestActivity, getPreviousIngestTotals } from '@/services/job'
import { getProcessedMessages } from '@/services/processed-messages'
import { getSettingsForAdmin } from '@/services/settings'
import { getVisibleJobRunHistory } from './getVisibleJobRunHistory'
import { getVisiblePollStatus } from './getVisiblePollStatus'
import { resolveHistoricalPollStatus } from './resolveHistoricalPollStatus'
import { serializeProcessedEmails } from './serializeProcessedEmails'

/**
 * Everything the ingest page renders. Without an explicit jobId the page shows
 * the whole picture — the latest runs, the most recent emails across runs and
 * the activity chart — instead of scoping itself to the last run, which is
 * usually empty because a poll that found no new mail still creates a run.
 */
export async function getIngestPageData(jobId?: number) {
  const now = new Date()
  const [pollStatus, jobRuns, activity, previousTotals, settings] =
    await Promise.all([
      getVisiblePollStatus(),
      getVisibleJobRunHistory(50),
      getIngestActivity(INGEST_ACTIVITY_DAYS, now),
      getPreviousIngestTotals(INGEST_ACTIVITY_DAYS, now),
      Promise.resolve(getSettingsForAdmin()),
    ])

  const selectedJobId = jobId ?? pollStatus.activeJobRunId ?? undefined
  const selectedRun = jobRuns.find((run) => run.id === selectedJobId) ?? null

  const serializedEmails = serializeProcessedEmails(
    await getProcessedMessages(50, jobId),
  )

  const isHistoricalJobContext =
    selectedRun !== null && selectedRun.id !== pollStatus.activeJobRunId

  const displayPollStatus = isHistoricalJobContext
    ? await resolveHistoricalPollStatus(selectedRun)
    : pollStatus

  return {
    pollStatus,
    displayPollStatus,
    jobRuns,
    activity,
    previousTotals,
    settings,
    serializedEmails,
    selectedRun,
    isHistoricalJobContext,
    effectiveJobId: selectedJobId,
  }
}
