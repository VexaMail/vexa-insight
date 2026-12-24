import { domains, getDb, runMigrations } from '@/lib/db'
import { resolveDiagnosticsQueryWindow } from '@/utils/diagnostics'
import { beforeAll, describe, expect, it } from 'vitest'
import { getDomainDiagnosticsReportAggregate } from '../src/services/ai/use-cases/getDomainDiagnosticsReportAggregate'
import { getDiagnosticStats } from '../src/services/diagnostics/getDiagnosticStats'
import { seedDailyReports } from './setup/seedDailyReports'
import { setupTestDb } from './setup/setupTestDb'

const now = new Date('2026-10-20T12:00:00Z')

describe('the diagnostics page window', () => {
  let domainId = 0

  beforeAll(() => {
    setupTestDb()
    runMigrations()
    // Ending at 01:00 UTC on each of 1 to 20 October.
    seedDailyReports(
      Array.from({ length: 20 }, (_, i) => Date.UTC(2026, 9, i + 1, 1)),
    )
    domainId = getDb().select().from(domains).get()?.id ?? 0
  })

  it.each([
    { name: 'last 7 days', days: 7, from: undefined, to: undefined, count: 7 },
    {
      name: 'a week',
      days: 30,
      from: '2026-10-01',
      to: '2026-10-07',
      count: 7,
    },
    { name: 'a day', days: 30, from: '2026-10-07', to: '2026-10-07', count: 1 },
    { name: 'all time', days: 9999, from: undefined, to: undefined, count: 20 },
  ])(
    'counts the whole UTC days of $name',
    async ({ days, from, to, count }) => {
      const { queryFromDate, queryToDate } = resolveDiagnosticsQueryWindow(
        days,
        from ? new Date(from) : undefined,
        to ? new Date(to) : undefined,
        now,
      )
      const stats = await getDiagnosticStats({
        domainId,
        startDate: queryFromDate,
        endDate: queryToDate,
      })
      const aggregate = await getDomainDiagnosticsReportAggregate(
        domainId,
        queryFromDate,
        queryToDate,
      )
      expect(stats.totalEvents).toBe(count * 10)
      expect(aggregate).toMatchObject({ totalMessages: count * 10 })
    },
  )
})
