/** The latest ingest runs, as the Processing tile reads them. */
export type IngestRunHealth = {
  readonly lastRunAt: Date | null
  readonly lastRunSuccess: boolean | null
  readonly lastProcessed: number
  readonly lastIngested: number
  readonly lastErrorCount: number
  readonly lastErrorSummary: string | null
  /** How long the last run took; null while it runs or when it crashed. */
  readonly lastDurationMs: number | null
  readonly lastSuccessAt: Date | null
  /** Runs in the last 24 hours that ended unsuccessfully. */
  readonly failedRuns24h: number
  readonly runs24h: number
}
