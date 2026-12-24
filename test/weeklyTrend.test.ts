import { runMigrations } from '@/lib/db'
import { getTrendStats } from '@/services/reports'
import { beforeAll, expect, it, vi } from 'vitest'
import { seedDailyReports } from './setup/seedDailyReports'
import { setupTestDb } from './setup/setupTestDb'

vi.mock('@/services/auth', () => ({
  getAllowedDomainIds: vi.fn(async () => Promise.resolve(null)),
}))

beforeAll(() => {
  setupTestDb()
  runMigrations()
  seedDailyReports([
    Date.UTC(2025, 11, 28, 12), // Sunday, the week before
    Date.UTC(2025, 11, 31, 12),
    Date.UTC(2026, 0, 1, 12),
    Date.UTC(2026, 0, 5, 12), // Monday, the week after
  ])
})

it('keeps the week that contains 1 January in one point', async () => {
  const weeks = await getTrendStats('week')
  expect(weeks.map((w) => [w.date, w.passed + w.failed])).toEqual([
    ['2025-52', 10],
    ['2026-01', 20],
    ['2026-02', 10],
  ])
})
