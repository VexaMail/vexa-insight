import {
  eventRollupDaily,
  getDb,
  normalizedEvents,
  rawReports,
  runMigrations,
} from '@/lib/db'
import { checkReporterSilences } from '@/services/gaps'
import { getOrCreateDomainId } from '@/services/reports'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { insertSeedIp } from './setup/insertSeedIp'
import { resetDmarcDb } from './setup/resetDmarcDb'
import { setupTestDb } from './setup/setupTestDb'

const dispatched = vi.hoisted(() => vi.fn())
vi.mock('@/services/notifications', async (original) => ({
  ...(await original<object>()),
  dispatchReportEvent: dispatched,
}))

const DOMAIN = 'example.com'
const STOPPED = 'receiver-a'
const ACTIVE = 'receiver-b'
const DAY = 86_400
const NOW = Date.parse('2026-09-30T12:00:00Z')
const TODAY = Math.floor(NOW / 1000 / DAY)

describe('checkReporterSilences', () => {
  beforeAll(() => {
    setupTestDb()
    runMigrations()
  })

  let ipAddressId = 0
  beforeEach(() => {
    resetDmarcDb()
    dispatched.mockClear()
    ipAddressId = insertSeedIp(new Date(NOW))
  })

  /** Twenty daily reports, the last one `daysAgo` days before today. */
  async function seed(
    domain: string,
    orgName: string,
    daysAgo: number,
    isDemo = false,
  ): Promise<void> {
    const db = getDb()
    const domainId = await getOrCreateDomainId(db, domain)
    for (let i = 0; i < 20; i++) {
      const day = TODAY - daysAgo - i
      const reportEndDate = day * DAY
      const reportBeginDate = reportEndDate - DAY
      const report = db
        .insert(rawReports)
        .values({
          reportId: `${domain}-${orgName}-${String(i)}`,
          orgName,
          beginDate: reportBeginDate,
          endDate: reportEndDate,
          rawXml: '<feedback/>',
          ingestedAt: new Date(NOW),
          isDemo,
        })
        .returning({ id: rawReports.id })
        .get()
      const event = {
        rawReportId: report.id,
        domainId,
        ipAddressId,
        spfResult: 'pass',
        dkimResult: 'pass',
        spfAligned: true,
        dkimAligned: true,
        disposition: 'none',
        count: 1,
        reportBeginDate,
        reportEndDate,
        createdAt: new Date(NOW),
      }
      // Two rows per report: a report must still count once.
      db.insert(normalizedEvents).values([event, event]).run()
      db.insert(eventRollupDaily)
        .values({ domainId, day, totalCount: 2, passedCount: 2 })
        .onConflictDoNothing()
        .run()
    }
  }

  it('announces the receiver that stopped, on one day only', async () => {
    await seed(DOMAIN, STOPPED, 4)
    await seed(DOMAIN, ACTIVE, 0)

    expect(await checkReporterSilences(NOW - DAY * 1000)).toEqual([])
    expect(await checkReporterSilences(NOW)).toHaveLength(1)
    expect(await checkReporterSilences(NOW + DAY * 1000)).toEqual([])

    expect(dispatched).toHaveBeenCalledExactlyOnceWith(
      'reports.reporter_stopped',
      DOMAIN,
      {
        reporter: STOPPED,
        lastReportDate: '2026-09-26',
        silentDays: 4,
        typicalGapDays: 1,
        reportsLast30Days: 20,
      },
    )
  })

  it('announces it later when the daily check did not run', async () => {
    await seed(DOMAIN, STOPPED, 6)
    await seed(DOMAIN, ACTIVE, 0)

    expect(await checkReporterSilences(NOW)).toHaveLength(1)
    expect(await checkReporterSilences(NOW)).toEqual([])
  })

  it('judges each domain on its own', async () => {
    await seed('a.example.com', STOPPED, 4)
    await seed('a.example.com', ACTIVE, 0)
    await seed('b.example.com', STOPPED, 0)

    const silences = await checkReporterSilences(NOW)
    expect(silences.map((row) => row.domainName)).toEqual(['a.example.com'])
  })

  it('leaves a domain that lost every receiver to reports.stopped', async () => {
    await seed(DOMAIN, STOPPED, 4)
    await seed(DOMAIN, ACTIVE, 4)

    expect(await checkReporterSilences(NOW)).toEqual([])
    expect(dispatched).not.toHaveBeenCalled()
  })

  it('ignores demo reports', async () => {
    await seed(DOMAIN, STOPPED, 4, true)
    await seed(DOMAIN, ACTIVE, 0)

    expect(await checkReporterSilences(NOW)).toEqual([])
  })
})
