import { REPORTER_LOOKBACK_DAYS } from '@/constants/gaps'
import { domains, getDb, normalizedEvents, rawReports } from '@/lib/db'
import type { ReporterSilence } from '@/types/gaps'
import { DAY_SECONDS } from '@/utils/dates'
import { summarizeReporterCoverage } from '@/utils/gaps'
import { and, eq, gte } from 'drizzle-orm'

/** The silent regular receivers of every domain, leaving demo reports out. */
export async function getReporterSilences(
  nowMs = Date.now(),
): Promise<ReporterSilence[]> {
  const nowSeconds = Math.floor(nowMs / 1000)
  const reports = await getDb()
    .selectDistinct({
      reportId: rawReports.id,
      domainId: domains.id,
      domainName: domains.name,
      orgName: rawReports.orgName,
      endDate: rawReports.endDate,
    })
    .from(normalizedEvents)
    .innerJoin(rawReports, eq(normalizedEvents.rawReportId, rawReports.id))
    .innerJoin(domains, eq(normalizedEvents.domainId, domains.id))
    .where(
      and(
        gte(
          normalizedEvents.reportEndDate,
          nowSeconds - REPORTER_LOOKBACK_DAYS * DAY_SECONDS,
        ),
        eq(rawReports.isDemo, false),
      ),
    )
  return [...Map.groupBy(reports, (report) => report.domainId)].flatMap(
    ([domainId, rows]) =>
      summarizeReporterCoverage(rows, nowSeconds)
        .filter((coverage) => coverage.silent)
        .map((coverage) => ({
          domainId,
          domainName: rows[0]?.domainName ?? '',
          coverage,
        })),
  )
}
