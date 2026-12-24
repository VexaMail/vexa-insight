import * as db from '@/lib/db'
import { getIngestActivity, getPreviousIngestTotals } from '@/services/job'
import { beforeAll, expect, it } from 'vitest'
import { setupTestDb } from './setup/setupTestDb'

const NOW = new Date('2026-03-30T15:00:00Z')

beforeAll(() => {
  setupTestDb()
  db.runMigrations()
  for (const [day, processed] of [
    ['2026-01-01T10:00:00Z', 1],
    ['2026-02-28T10:00:00Z', 2],
    ['2026-03-01T01:00:00Z', 4],
    ['2026-03-20T10:00:00Z', 8],
    ['2026-03-30T10:00:00Z', 16],
  ] as const) {
    const runAt = new Date(day)
    db.getDb()
      .insert(db.jobRuns)
      .values({ runAt, completedAt: runAt, success: true, processed })
      .run()
  }
})

it('returns every one of the last 30 days, the ones without a run too', async () => {
  const activity = await getIngestActivity(30, NOW)
  expect(activity).toHaveLength(30)
  expect(activity[0]).toMatchObject({ date: '2026-03-01', processed: 4 })
  expect(activity[1]).toMatchObject({ date: '2026-03-02', successfulRuns: 0 })
  expect(activity.at(-1)).toMatchObject({ date: '2026-03-30', processed: 16 })
})

it('compares with the 30 days right before them', async () => {
  expect(await getPreviousIngestTotals(30, NOW)).toMatchObject({ processed: 2 })
})
