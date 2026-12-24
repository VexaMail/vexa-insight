import { runMigrations } from '@/lib/db'
import { NextRequest } from 'next/server'
import { beforeAll, expect, it, vi } from 'vitest'
import { GET } from '../app/api/v1/reports/route'
import { seedDomainsSummaryFixture } from './setup/seedDomainsSummaryFixture'
import { setupTestDb } from './setup/setupTestDb'

vi.mock('@/services/auth/getSession', () => ({
  getSession: async () =>
    Promise.resolve({
      user: { id: 'u1', username: 'user@example.com', role: 'admin' },
    }),
}))

let domainId = 0

beforeAll(() => {
  setupTestDb()
  runMigrations()
  const unix = (day: string) => Date.parse(`${day}T00:00:00Z`) / 1000
  domainId =
    seedDomainsSummaryFixture({
      domainCount: 2,
      reportsPerDomain: 1,
      eventsPerReport: 1,
      beginUnix: unix('2026-01-10'),
      endUnix: unix('2026-01-11'),
      now: new Date('2026-01-12T00:00:00Z'),
    }).domainIds[0] ?? 0
})

const total = async (query: string) => {
  const url = `https://example.com/api/v1/reports?domainId=${String(domainId)}${query}`
  const response = await GET(new NextRequest(url))
  return ((await response.json()) as { data: { total: number } }).data.total
}

it('applies the dates and the domain name next to a domain id', async () => {
  expect(await total('')).toBe(1)
  expect(await total('&from=2026-01-01&to=2026-01-31')).toBe(1)
  expect(await total('&from=2026-02-01&to=2026-02-28')).toBe(0)
  expect(await total('&domain=example0.com')).toBe(1)
  expect(await total('&domain=example1.com')).toBe(0)
})
