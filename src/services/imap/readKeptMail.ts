import { listKeptMailIds } from '@/services/processed-messages'
import type { ReadKeptMailResult } from '@/types/imap'
import { readOneKeptMail } from './readOneKeptMail'

/**
 * Reads the kept unreadable mail again, one message at a time. A poll passes
 * `untriedOnly`, so each app version tries every message once.
 */
export async function readKeptMail(
  untriedOnly: boolean,
  jobRunId?: number,
): Promise<ReadKeptMailResult> {
  const result: ReadKeptMailResult = {
    read: 0,
    unreadable: 0,
    ingested: 0,
    skipped: 0,
    errors: [],
  }
  for (const id of listKeptMailIds(untriedOnly)) {
    const outcome = await readOneKeptMail(id, jobRunId)
    if (outcome === null) {
      result.unreadable += 1
      continue
    }
    if (outcome.errors.length === 0) result.read += 1
    result.ingested += outcome.ingested
    result.skipped += outcome.skipped
    result.errors.push(...outcome.errors)
  }
  return result
}
