export type JobRunRow = {
  id: number
  runAt: Date
  success: boolean
  processed: number
  ingested: number
  errorCount: number
  errorSummary: string | null
  /** How long the run took; null while it runs or when it crashed. */
  durationMs: number | null
}
