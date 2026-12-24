/** The counts of one finished ingest run. */
export type IngestRunResult = {
  processed: number
  ingested: number
  skipped: number
  errorCount: number
}
