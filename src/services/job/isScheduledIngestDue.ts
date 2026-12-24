import { getConfig } from '@/services/config'
import { scheduledRunDueAtMs } from '@/utils/dates'
import { hasConfiguredImapAccount } from '@/utils/imap'
import { getLastRunStartedAt } from './getLastRunStartedAt'

/**
 * Whether the settings, read now, ask for a scheduled ingest: a complete
 * mailbox exists and one interval has passed since the last run started.
 */
export async function isScheduledIngestDue(now: Date): Promise<boolean> {
  const config = getConfig()
  if (!hasConfiguredImapAccount(config)) return false
  if (config.ingestionIntervalMinutes < 1) return false
  const dueAt = scheduledRunDueAtMs(
    now,
    config.ingestionIntervalMinutes,
    await getLastRunStartedAt(),
  )
  return now.getTime() >= dueAt
}
