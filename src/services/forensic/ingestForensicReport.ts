import {
  FORENSIC_DAILY_CAP_PER_DOMAIN,
  FORENSIC_INTAKE_CAP_PER_DOMAIN,
} from '@/constants/forensic'
import { getDb } from '@/lib/db'
import type { ForensicIngestResult, ForensicReport } from '@/types/forensic'
import { countForensicReportsForDay } from './countForensicReportsForDay'
import { countForensicReportsReceivedToday } from './countForensicReportsReceivedToday'
import { findMonitoredDomain } from './findMonitoredDomain'
import { insertForensicReport } from './insertForensicReport'
import { notifyForensicReport } from './notifyForensicReport'

/**
 * Stores one failure report unless its domain is not monitored or reached a
 * daily cap, or its mail was already stored, and notifies webhooks of a newly
 * stored one.
 */
export function ingestForensicReport(
  report: ForensicReport,
): ForensicIngestResult {
  const result = getDb().transaction((tx): ForensicIngestResult => {
    const domain = findMonitoredDomain(tx, report.reportedDomain)
    if (domain === null) return { ingested: false, reason: 'unknown_domain' }
    const storedForDay = countForensicReportsForDay(
      tx,
      domain,
      report.arrivalDate,
    )
    if (
      storedForDay >= FORENSIC_DAILY_CAP_PER_DOMAIN ||
      countForensicReportsReceivedToday(tx, domain) >=
        FORENSIC_INTAKE_CAP_PER_DOMAIN
    ) {
      return { ingested: false, reason: 'daily_cap' }
    }
    const forensicReportId = insertForensicReport(tx, report)
    if (forensicReportId === null)
      return { ingested: false, reason: 'duplicate' }
    return { ingested: true, forensicReportId }
  })
  if (result.ingested) notifyForensicReport(report)
  return result
}
