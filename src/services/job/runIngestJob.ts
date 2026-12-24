import { executeIngestRun } from './executeIngestRun'
import { ingestJobGuard } from './ingestJobGuard'
import type { IngestRunResult } from './IngestRunResult'
import type { RunIngestJobOptions } from './RunIngestJobOptions'

/**
 * Runs one ingest over all configured accounts, unless one is still running in
 * this process: then nothing happens and the result is null.
 */
export async function runIngestJob(
  options: RunIngestJobOptions = {},
): Promise<IngestRunResult | null> {
  if (ingestJobGuard.held) return null
  ingestJobGuard.held = true
  try {
    return await executeIngestRun(options)
  } finally {
    ingestJobGuard.held = false
  }
}
