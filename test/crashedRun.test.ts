import * as db from '@/lib/db'
import { getIngestActivity, getPollStatusFromDb } from '@/services/job'
import { beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { queryRunHealth } from '../src/services/ingest/queryRunHealth'
import { setupTestDb } from './setup/setupTestDb'

const minutesAgo = (minutes: number) =>
  // The database stores whole seconds.
  new Date((Math.floor(Date.now() / 1000) - minutes * 60) * 1000)

const addRun = (startedAt: Date, completedAt: Date | null) =>
  db
    .getDb()
    .insert(db.jobRuns)
    .values({ runAt: startedAt, success: true, completedAt })
    .returning({ id: db.jobRuns.id })
    .get().id

/** A run in progress whose last heartbeat was `heartbeat`. */
const leaveRunning = (startedAt: Date, heartbeat: Date) => {
  const id = addRun(startedAt, null)
  db.getDb()
    .insert(db.pollStatus)
    .values({
      id: 1,
      isRunning: true,
      lastCheck: heartbeat,
      activeJobRunId: id,
    })
    .run()
  return id
}
const runWithId = (id: number) =>
  db
    .getDb()
    .select()
    .from(db.jobRuns)
    .all()
    .find((run) => run.id === id)

beforeAll(() => {
  setupTestDb()
  db.runMigrations()
})

beforeEach(() => {
  db.getDb().delete(db.pollStatus).run()
  db.getDb().delete(db.jobRuns).run()
})

describe('a run whose process died', () => {
  it('is closed as failed and never counts as the last success', async () => {
    const good = minutesAgo(60)
    addRun(good, minutesAgo(59))
    const lastHeartbeat = minutesAgo(3)
    const crashed = leaveRunning(minutesAgo(10), lastHeartbeat)

    const status = await getPollStatusFromDb()

    expect(status).toMatchObject({ isRunning: false, lastCheck: good })
    expect(runWithId(crashed)).toMatchObject({
      success: false,
      errorCount: 1,
      completedAt: lastHeartbeat,
      errorSummary: expect.stringContaining('never completed') as string,
    })
    expect(await queryRunHealth(new Date())).toMatchObject({
      lastRunSuccess: false,
      lastSuccessAt: good,
      failedRuns24h: 1,
    })
  })
})

it('does not count a run in progress as a success', async () => {
  const running = leaveRunning(minutesAgo(1), minutesAgo(0))

  expect((await getPollStatusFromDb()).isRunning).toBe(true)
  expect(runWithId(running)?.completedAt).toBeNull()
  expect((await queryRunHealth(new Date())).lastSuccessAt).toBeNull()
  const activity = await getIngestActivity()
  expect(activity.every((day) => day.successfulRuns === 0)).toBe(true)
})

it('counts as failed in the health before anything else reads the state', async () => {
  leaveRunning(minutesAgo(10), minutesAgo(3))
  expect(await queryRunHealth(new Date())).toMatchObject({
    lastRunSuccess: false,
    failedRuns24h: 1,
  })
})
