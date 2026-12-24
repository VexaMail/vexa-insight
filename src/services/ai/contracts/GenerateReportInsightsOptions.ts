export type GenerateReportInsightsOptions = {
  reportId: number
  timeoutMs?: number
  /** Ask the provider again even when an analysis is known. */
  fresh?: boolean | undefined
  maxTokens?: number
  temperature?: number
}
