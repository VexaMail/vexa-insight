import { DAY_SECONDS, buildIpDateRange } from '@/utils/dates'
import { parseDmarcXml } from '@/utils/dmarc'
import { computeIpsKpis } from '@/utils/ips'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { beforeAll, describe, expect, it, vi } from 'vitest'
import { setupTestDb } from './setup/setupTestDb'

vi.mock('@/services/auth', () => ({
  canSeeMailboxActivity: vi.fn(async () => Promise.resolve(true)),
  getAllowedDomainIds: vi.fn(async () => Promise.resolve(null)),
  getAllowedDomainNames: vi.fn(async () => Promise.resolve(null)),
  getSession: vi.fn(async () => Promise.resolve(null)),
}))

/** The dashboard, the sources page and the domains must show one compliance rate for one window. */
describe('DMARC compliance across pages', () => {
  const now = new Date()
  const utcDay = (daysAgo: number): Date =>
    new Date(
      (Math.floor(now.getTime() / 1000 / DAY_SECONDS) - daysAgo) *
        DAY_SECONDS *
        1000,
    )

  beforeAll(async () => {
    setupTestDb()
    const { runMigrations } = await import('@/lib/db')
    runMigrations()
    const { runSeedDemo } = await import('@/services/seed')
    runSeedDemo({ force: true })
    // Warmed here, under the hook's longer limit, not inside the first case.
    await import('@/services/dashboard')
    const { ingestParsedReport } = await import('@/services/reports')
    await ingestParsedReport(
      parseDmarcXml(
        readFileSync(path.join(__dirname, 'fixtures', 'dmarc', 'google.xml')),
      ),
    )
  }, 60_000)

  it.each([
    { name: 'all time', days: 9999, from: undefined, to: undefined },
    { name: 'the last 7 days', days: 7, from: undefined, to: undefined },
    // `to` is a date picked in the filter: midnight UTC, and the day counts whole.
    { name: 'a picked range', days: 30, from: utcDay(9), to: utcDay(3) },
  ])('agrees over $name', async ({ days, from, to }) => {
    const { getDb, domains } = await import('@/lib/db')
    const { getTriageOverview } = await import('@/services/dashboard')
    const { getDomainSummary, getIpSources } =
      await import('@/services/reports')

    const { kpis } = await getTriageOverview({
      days,
      now,
      ...(from ? { from } : {}),
      ...(to ? { to } : {}),
    })
    const sources = computeIpsKpis(
      await getIpSources(buildIpDateRange(days, from, to, now)),
    )
    const perDomain = await Promise.all(
      (await getDb().select().from(domains)).map(async ({ id }) =>
        getDomainSummary(
          id,
          from ?? (days === 9999 ? undefined : utcDay(days - 1)),
          to,
        ),
      ),
    )
    const sum = (key: 'passedCount' | 'totalMessages'): number =>
      perDomain.reduce((total, summary) => total + (summary?.[key] ?? 0), 0)

    expect(kpis.passCurrent.total).toBeGreaterThan(0)
    expect(kpis.passCurrent.passed).toBeLessThan(kpis.passCurrent.total)
    expect({
      passed: sources.dmarcPassMessages,
      total: sources.totalMessages,
    }).toEqual({
      passed: kpis.passCurrent.passed,
      total: kpis.passCurrent.total,
    })
    expect({ passed: sum('passedCount'), total: sum('totalMessages') }).toEqual(
      { passed: kpis.passCurrent.passed, total: kpis.passCurrent.total },
    )
  })
})
