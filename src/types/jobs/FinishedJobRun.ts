/** The stored columns that tell whether, and when, a job run finished. */
export type FinishedJobRun = {
  readonly runAt: Date
  readonly completedAt: Date | null
  readonly success: boolean
  readonly errorSummary: string | null
}
