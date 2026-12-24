import type { ImapAccountConfig } from '@/types/config'
import type { FetchAndIngestHooks, FetchAndIngestResult } from '@/types/imap'
import { buildFetchAttachmentsOptionsFromHooks } from '@/utils/imap'
import { fetchAttachments } from './fetchAttachments'
import { ingestCollectedMessage } from './ingestCollectedMessage'
import { reportAlreadyProcessed } from './reportAlreadyProcessed'

/**
 * Fetches DMARC report messages from IMAP (last N days) and ingests each one
 * while its folder is still open, recording and post-processing a message
 * only after its reports ingested. A message whose ingest failed stays
 * unrecorded in its mailbox, so the next poll retries it; each such failure
 * is one entry of `errors`, as is a folder that could not be read. A failure
 * that ends the poll of the account keeps what was counted until then.
 */
export async function runFetchAndIngest(
  days: number,
  account: ImapAccountConfig,
  hooks: FetchAndIngestHooks,
): Promise<FetchAndIngestResult> {
  const result: FetchAndIngestResult = {
    errors: [],
    ingested: 0,
    processed: 0,
    skipped: 0,
  }
  let alreadyProcessed = 0
  const options = {
    ...buildFetchAttachmentsOptionsFromHooks(hooks),
    onAlreadyProcessed: () => {
      alreadyProcessed += 1
    },
    onError: (line: string) => {
      result.errors.push(line)
    },
  }
  try {
    for await (const message of fetchAttachments(days, account, options)) {
      result.processed += message.attachments.length
      if (hooks.onProgress) {
        await hooks.onProgress(result.processed)
      }
      const outcome = await ingestCollectedMessage(message)
      result.ingested += outcome.ingested
      result.skipped += outcome.skipped
      result.errors.push(...outcome.errors)
    }
    // It counts as a clean poll of the mailbox, so not after an error.
    if (result.errors.length === 0) {
      await reportAlreadyProcessed(account.id, options, alreadyProcessed)
    }
  } catch (err: unknown) {
    const reason = err instanceof Error ? err.message : String(err)
    console.error('[ingest] job failed for account:', account.server, reason)
    result.errors.push(reason)
  }
  return result
}
