import type { RetentionSettings } from '@/types/retention'

/** Only the retention settings of a wider settings object. */
export function pickRetentionSettings(
  source: RetentionSettings,
): RetentionSettings {
  return {
    retentionReportsDays: source.retentionReportsDays,
    retentionProcessedMessagesDays: source.retentionProcessedMessagesDays,
    retentionAuditLogDays: source.retentionAuditLogDays,
    retentionPollEventsDays: source.retentionPollEventsDays,
  }
}
