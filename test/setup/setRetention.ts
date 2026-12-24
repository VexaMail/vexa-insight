import type { SettingsUpdatePayload } from '@/types/settings'

/** Saves retention settings through the service, everything else at default. */
export async function setRetention(values: SettingsUpdatePayload) {
  const { updateSettings } = await import('@/services/settings')
  updateSettings({
    retentionReportsDays: 0,
    retentionProcessedMessagesDays: 0,
    retentionAuditLogDays: 0,
    retentionPollEventsDays: 90,
    ingestionDaysBack: 30,
    ...values,
  })
}
