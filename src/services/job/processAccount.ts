import { runFetchAndIngest } from '@/services/imap'
import type { FetchAndIngestResult } from '@/types/imap'
import { accountFetchHooks } from './accountFetchHooks'
import type { ProcessAccountInput } from './ProcessAccountInput'
import { reportAccountStart } from './reportAccountStart'

/** Runs fetch + ingest for a single IMAP account. */
export async function processAccount(
  input: ProcessAccountInput,
): Promise<FetchAndIngestResult> {
  await reportAccountStart(input)
  return runFetchAndIngest(input.days, input.account, accountFetchHooks(input))
}
