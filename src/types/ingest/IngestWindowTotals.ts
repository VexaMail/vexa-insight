/** Emails fetched and reports stored by the runs of one time window. */
export type IngestWindowTotals = {
  readonly processed: number
  readonly ingested: number
}
