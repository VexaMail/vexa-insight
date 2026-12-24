import { UNLIMITED_RETENTION } from '@/constants/retention'
import { getSettingsRow } from '@/services/settings-store'
import type { PruneTablesResult } from '@/types/retention'
import { pruneExpiredSessions } from './pruneExpiredSessions'
import { pruneOldAuditEvents } from './pruneOldAuditEvents'
import { pruneOldForensicReports } from './pruneOldForensicReports'
import { pruneOldPollEvents } from './pruneOldPollEvents'
import { pruneOldProcessedMessages } from './pruneOldProcessedMessages'
import { pruneOldReports } from './pruneOldReports'
import { pruneOldTlsReports } from './pruneOldTlsReports'
import { pruneOldUnparsedMessages } from './pruneOldUnparsedMessages'

/**
 * Removes expired sessions and whatever is past the retention settings.
 * Without a settings row nothing but the sessions is touched.
 */
export async function pruneTables(
  now: Date = new Date(),
): Promise<PruneTablesResult> {
  const settings = getSettingsRow() ?? UNLIMITED_RETENTION
  const reportDays = settings.retentionReportsDays
  return {
    sessions: pruneExpiredSessions(now),
    pollEvents: pruneOldPollEvents(now, settings.retentionPollEventsDays),
    auditEvents: pruneOldAuditEvents(now, settings.retentionAuditLogDays),
    processedMessages: pruneOldProcessedMessages(
      now,
      settings.retentionProcessedMessagesDays,
      settings.ingestionDaysBack,
    ),
    reports: await pruneOldReports(now, reportDays),
    tlsReports: pruneOldTlsReports(now, reportDays),
    forensicReports: pruneOldForensicReports(now, reportDays),
    unparsedMessages: pruneOldUnparsedMessages(
      now,
      reportDays,
      settings.ingestionDaysBack,
    ),
  }
}
