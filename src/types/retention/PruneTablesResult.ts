/** Rows removed by one retention prune, per table. */
export type PruneTablesResult = {
  readonly sessions: number
  readonly pollEvents: number
  readonly auditEvents: number
  readonly processedMessages: number
  readonly reports: number
  readonly tlsReports: number
  readonly forensicReports: number
  readonly unparsedMessages: number
}
