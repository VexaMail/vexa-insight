import type { IngestJobTotals } from './IngestJobTotals'

/** The counters of a run that has not processed anything yet. */
export function createIngestJobTotals(): IngestJobTotals {
  return { processed: 0, ingested: 0, skipped: 0, errors: [] }
}
