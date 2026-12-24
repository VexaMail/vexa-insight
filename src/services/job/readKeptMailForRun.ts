import { readKeptMail } from '@/services/imap'
import type { IngestJobTotals } from './IngestJobTotals'

/**
 * Lets a new app version read the mail earlier ones could not, before the
 * mailboxes are polled. A failure is recorded and never stops the poll.
 */
export async function readKeptMailForRun(
  totals: IngestJobTotals,
  jobRunId: number | undefined,
): Promise<void> {
  try {
    const result = await readKeptMail(true, jobRunId)
    totals.processed += result.ingested + result.skipped
    totals.ingested += result.ingested
    totals.skipped += result.skipped
    totals.errors.push(...result.errors)
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err)
    totals.errors.push(`reading kept mail again: ${message}`)
  }
}
