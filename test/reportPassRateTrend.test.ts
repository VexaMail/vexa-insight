import { getDb, normalizedEvents, runMigrations } from '@/lib/db'
import { getAllowedDomainIds } from '@/services/auth'
import { attachPassRateTrend, getReportsInDateRange } from '@/services/reports'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { insertSeedDomains } from './setup/insertSeedDomains'
import { insertSeedIp } from './setup/insertSeedIp'
import { insertSeedReport } from './setup/insertSeedReport'
import { resetDmarcDb } from './setup/resetDmarcDb'
import { setupTestDb } from './setup/setupTestDb'

vi.mock('@/services/auth', () => ({ getAllowedDomainIds: vi.fn() }))

const DAY = 86_400
const START = Date.parse('2026-06-01T00:00:00Z') / 1000

describe('pass rate trend of a reports list row', () => {
  let domainIds: number[] = []
  let ipId = 0

  /** One report of `day` with 10 messages, `passing` of them aligned. */
  const seedDay = (domainIndex: number, day: number, passing: number) => {
    const now = new Date((START + day * DAY) * 1000)
    const span = {
      beginUnix: START + day * DAY,
      endUnix: START + (day + 1) * DAY,
    }
    const rawReportId = insertSeedReport({
      domainIndex,
      reportIndex: day,
      ...span,
      now,
    })
    for (const aligned of [true, false]) {
      getDb()
        .insert(normalizedEvents)
        .values({
          rawReportId,
          domainId: domainIds[domainIndex] ?? 0,
          ipAddressId: ipId,
          spfResult: 'pass',
          dkimResult: 'pass',
          spfAligned: aligned,
          dkimAligned: false,
          disposition: 'none',
          count: aligned ? passing : 10 - passing,
          reportBeginDate: span.beginUnix,
          reportEndDate: span.endUnix,
          createdAt: now,
        })
        .run()
    }
  }

  const trends = async (pageSize: number, domain: string) => {
    const page = await attachPassRateTrend(
      await getReportsInDateRange({ page: 1, pageSize, domain }),
    )
    return page.items.map((item) => item.passRateTrend)
  }

  beforeAll(() => {
    setupTestDb()
    runMigrations()
  })

  beforeEach(() => {
    resetDmarcDb()
    vi.mocked(getAllowedDomainIds).mockResolvedValue(null)
    const now = new Date(START * 1000)
    domainIds = insertSeedDomains(2, now)
    ipId = insertSeedIp(now)
  })

  it('ends each row at its own report and keeps domains apart', async () => {
    seedDay(0, 0, 10)
    seedDay(0, 1, 5)
    seedDay(0, 2, 8)
    seedDay(1, 1, 0)
    expect(await trends(10, 'example0.com')).toEqual([
      [100, 50, 80],
      [100, 50],
      [100],
    ])
    expect(await trends(10, 'example1.com')).toEqual([[0]])
  })

  it('reads reports before the page, the last fourteen at most', async () => {
    for (let day = 0; day < 20; day++) seedDay(0, day, day === 5 ? 0 : 10)
    const [latest] = await trends(1, 'example0.com')
    expect(latest).toHaveLength(14)
    expect(latest?.every((rate) => rate === 100)).toBe(true)
  })

  it('draws nothing from a domain the viewer may not see', async () => {
    seedDay(0, 0, 10)
    const page = await getReportsInDateRange({ page: 1, pageSize: 10 })
    vi.mocked(getAllowedDomainIds).mockResolvedValue(domainIds.slice(1))
    const { items } = await attachPassRateTrend(page)
    expect(items[0]?.passRateTrend).toEqual([])
  })

  it('leaves an empty page alone', async () => {
    expect(await trends(10, 'example0.com')).toEqual([])
  })
})
