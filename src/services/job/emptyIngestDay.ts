import type { IngestActivityPoint } from '@/types/ingest'

/** A day on which no ingest ran. */
export function emptyIngestDay(date: string): IngestActivityPoint {
  return {
    date,
    successfulRuns: 0,
    failedRuns: 0,
    processed: 0,
    ingested: 0,
    errors: 0,
  }
}
