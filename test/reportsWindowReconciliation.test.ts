import { beforeAll, describe, expect, it, vi } from 'vitest'
import { seedDailyReports } from './setup/seedDailyReports'
import { setupTestDb } from './setup/setupTestDb'

vi.mock('@/services/auth', () => ({
  canSeeMailboxActivity: vi.fn(async () => Promise.resolve(true)),
  getAllowedDomainIds: vi.fn(async () => Promise.resolve(null)),
  getAllowedDomainNames: vi.fn(async () => Promise.resolve(null)),
  getSession: vi.fn(async () => Promise.resolve(null)),
}))

/** One report per day, 1 to 7 October, each ending at 23:59:59 UTC. */
describe('a picked date range on the reports page and the overview', () => {
  beforeAll(async () => {
    setupTestDb()
    const { runMigrations } = await import('@/lib/db')
    runMigrations()
    // Warmed here, under the hook's longer limit, not inside the first case.
    await import('@/services/dashboard')
    await import('@/services/reports')
    seedDailyReports(
      Array.from({ length: 7 }, (_, i) => Date.UTC(2026, 9, i + 1, 23, 59, 59)),
    )
  }, 60_000)

  it.each([
    { from: '2026-10-01', to: '2026-10-07', reports: 7 },
    { from: '2026-10-07', to: '2026-10-07', reports: 1 },
  ])('counts $from to $to whole', async ({ from, to, reports }) => {
    const { getTriageOverview } = await import('@/services/dashboard')
    const {
      getAggregateStats,
      getReportsInDateRange,
      getReportsWindowSummary,
      listMatchingReports,
    } = await import('@/services/reports')
    const { parseReportsWindowFilter } = await import('@/utils/reports')
    const { dateRangeQuerySchema } = await import('@/validators/query')

    const query = { days: 'custom', from, to }
    const range = dateRangeQuerySchema.parse(query)
    const overview = await getTriageOverview({
      days: 30,
      from: new Date(from),
      to: new Date(to),
      now: new Date('2026-10-20T12:00:00Z'),
    })
    const messages = overview.kpis.messages.current
    const summary = await getReportsWindowSummary(
      parseReportsWindowFilter(query),
    )
    const list = await getReportsInDateRange({
      ...range,
      page: 1,
      pageSize: 25,
    })
    const stats = await getAggregateStats(range.from, range.to)

    expect(overview.kpis.reports.current).toBe(reports)
    expect(summary).toMatchObject({ reports, messages })
    expect(list.total).toBe(reports)
    expect(await listMatchingReports(range)).toHaveLength(reports)
    expect(stats).toMatchObject({
      totalReports: reports,
      totalEmails: messages,
    })
  })
})
