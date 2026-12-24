import { domains, getDb, rawReports, runMigrations } from '@/lib/db'
import { getAllowedDomainIds, getSession } from '@/services/auth'
import type { PaginatedReports, ReportRow } from '@/types/reports'
import { eq } from 'drizzle-orm'
import type { NextRequest } from 'next/server'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { seedDailyReports } from './setup/seedDailyReports'
import { setupTestDb } from './setup/setupTestDb'

vi.mock('@/services/auth', () => ({
  getAllowedDomainIds: vi.fn(),
  getSession: vi.fn(),
}))

const listRoute = await import('../app/api/v1/reports/route')
const exportRoute = await import('../app/api/v1/reports/export/route')

const request = (query: string) =>
  new Request(
    `https://vexa.example.com/api/v1/reports?${query}`,
  ) as unknown as NextRequest

async function list(query: string): Promise<PaginatedReports> {
  const res = await listRoute.GET(request(query))
  return ((await res.json()) as { data: PaginatedReports }).data
}

const ids = (page: PaginatedReports) => page.items.map((r) => r.reportId)

/** 40 daily reports, the newest period first in and so last by default. */
describe('searching and sorting the reports list', () => {
  let domainId = 0

  beforeAll(() => {
    setupTestDb()
    runMigrations()
    seedDailyReports(
      Array.from({ length: 40 }, (_, i) => Date.UTC(2026, 9, 40 - i)),
    )
    domainId = getDb().select().from(domains).get()?.id ?? 0
    getDb()
      .update(rawReports)
      .set({ orgName: 'Example_Org' })
      .where(eq(rawReports.reportId, 'd0-r3'))
      .run()
  })

  beforeEach(() => {
    vi.mocked(getAllowedDomainIds).mockResolvedValue(null)
    vi.mocked(getSession).mockResolvedValue({
      userId: 1,
    } as unknown as Awaited<ReturnType<typeof getSession>>)
  })

  // The three queries behind the route: all dates, a range, and one domain.
  const scopes = ['', 'from=2026-01-01', 'domainId=ID']

  it.each(scopes)(
    'sorts every matching report, not one page (%s)',
    async (s) => {
      const scope = s.replace('ID', String(domainId))
      const newest = await list(`${scope}&sort=beginDate&dir=desc`)
      expect(ids(newest).slice(0, 2)).toEqual(['d0-r0', 'd0-r1'])
      expect(newest.items).toHaveLength(25)
      const rest = await list(`${scope}&sort=beginDate&dir=desc&page=2`)
      expect(new Set([...ids(newest), ...ids(rest)]).size).toBe(40)

      const oldest = await list(`${scope}&sort=beginDate&dir=asc`)
      expect(ids(oldest)[0]).toBe('d0-r39')
      const byOrg = await list(`${scope}&sort=orgName&dir=asc`)
      expect(ids(byOrg)[0]).toBe('d0-r3')
      const byId = await list(`${scope}&sort=reportId&dir=desc`)
      expect(ids(byId)[0]).toBe('d0-r9')
    },
  )

  it.each(scopes)('finds a report on any page (%s)', async (s) => {
    const scope = s.replace('ID', String(domainId))
    const found = await list(`${scope}&search=D0-R0`)
    expect([ids(found), found.total]).toEqual([['d0-r0'], 1])
    const byOrg = await list(`${scope}&search=example_`)
    expect([ids(byOrg), byOrg.total]).toEqual([['d0-r3'], 1])
    // A wildcard matches itself only.
    expect(
      (await list(`${scope}&search=${encodeURIComponent('%')}`)).total,
    ).toBe(0)
  })

  it('keeps the latest received first without a known sort key', async () => {
    for (const query of ['', 'sort=nonsense&dir=asc']) {
      expect(ids(await list(query))[0]).toBe('d0-r39')
    }
  })

  it('exports the reports the search finds, in the order of the list', async () => {
    const res = await exportRoute.GET(
      request('search=d0-r1&sort=beginDate&dir=desc'),
    )
    const { data } = (await res.json()) as { data: ReportRow[] }
    expect(data).toHaveLength(11)
    expect(data[0]?.reportId).toBe('d0-r1')
  })

  it('searches only the domains the caller may see', async () => {
    vi.mocked(getAllowedDomainIds).mockResolvedValue([domainId + 1])
    for (const scope of [
      '',
      'from=2026-01-01',
      `domainId=${String(domainId)}`,
    ]) {
      expect((await list(`${scope}&search=d0-r0`)).total).toBe(0)
    }
  })
})
