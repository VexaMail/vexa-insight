import { runMigrations } from '@/lib/db'
import { getIpLogs, getIpReports } from '@/services/reports'
import { buildIpDateRange } from '@/utils/dates'
import { beforeAll, expect, it, vi } from 'vitest'
import { seedDailyReports } from './setup/seedDailyReports'
import { setupTestDb } from './setup/setupTestDb'

vi.mock('@/services/auth', () => ({
  getAllowedDomainIds: vi.fn(async () => Promise.resolve(null)),
}))

beforeAll(() => {
  setupTestDb()
  runMigrations()
  // Midnight to midnight UTC, ending on 4, 5 and 6 October.
  seedDailyReports([4, 5, 6].map((day) => Date.UTC(2026, 9, day)))
})

it('lists the events of the same reports a source counts for a day', async () => {
  const day = new Date('2026-10-05')
  const dateRange = buildIpDateRange(undefined, day, day)
  const ip = '203.0.113.1'
  const reports = await getIpReports(ip, dateRange)
  const events = await getIpLogs({ ip, dateRange })

  expect(reports.map((row) => row.reportId)).toEqual(['d0-r1'])
  expect(new Set(events.map((row) => row.reportId))).toEqual(new Set(['d0-r1']))
})
