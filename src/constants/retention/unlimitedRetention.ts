import type { RetentionLimits } from '@/types/retention'

/** Used while there is no settings row: deletes nothing. */
export const UNLIMITED_RETENTION: RetentionLimits = {
  retentionReportsDays: 0,
  retentionProcessedMessagesDays: 0,
  retentionAuditLogDays: 0,
  retentionPollEventsDays: 0,
  ingestionDaysBack: 0,
}
