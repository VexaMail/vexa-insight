/** Days each kind of stored data is kept; 0 keeps it forever. */
export type RetentionSettings = {
  /** Aggregate, TLS and failure reports with everything computed from them. */
  retentionReportsDays: number
  retentionProcessedMessagesDays: number
  retentionAuditLogDays: number
  retentionPollEventsDays: number
}
