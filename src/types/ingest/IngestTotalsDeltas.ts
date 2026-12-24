/** Signed change of each ingest total; null when it cannot be compared. */
export type IngestTotalsDeltas = {
  readonly processed: string | null
  readonly ingested: string | null
}
