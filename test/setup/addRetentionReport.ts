import { endOfRetentionDay } from './endOfRetentionDay'
import { RETENTION_NOW } from './retentionNow'

/** One aggregate report with one record that ended `ageDays` days ago. */
export async function addRetentionReport(reportId: string, ageDays: number) {
  const db = await import('@/lib/db')
  const end = endOfRetentionDay(ageDays)
  const report = db
    .getDb()
    .insert(db.rawReports)
    .values({
      reportId,
      orgName: 'Example Receiver',
      beginDate: end - 86_399,
      endDate: end,
      rawXml: '<feedback/>',
      ingestedAt: RETENTION_NOW,
    })
    .returning({ id: db.rawReports.id })
    .get()
  const event = db
    .getDb()
    .insert(db.normalizedEvents)
    .values({
      rawReportId: report.id,
      domainId: 1,
      ipAddressId: 1,
      spfResult: 'pass',
      dkimResult: 'pass',
      spfAligned: true,
      dkimAligned: true,
      disposition: 'none',
      count: 5,
      reportBeginDate: end - 86_399,
      reportEndDate: end,
      createdAt: RETENTION_NOW,
    })
    .returning({ id: db.normalizedEvents.id })
    .get()
  db.getDb()
    .insert(db.normalizedEventDkimResults)
    .values({
      eventId: event.id,
      domain: 'example.com',
      selector: 's1',
      result: 'pass',
      isAligned: true,
    })
    .run()
}
