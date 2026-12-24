import * as db from '@/lib/db'
import type * as SettingsService from '@/services/settings'
import { afterEach, beforeAll, beforeEach, expect, it, vi } from 'vitest'
import { setupTestDb } from './setup/setupTestDb'

const jobs = vi.hoisted(() => new Map<string, () => Promise<void> | void>())
vi.mock('node-cron', () => ({
  default: {
    schedule: (expression: string, job: () => Promise<void> | void) => {
      jobs.set(expression, job)
    },
  },
}))

const runIngestJob = vi.hoisted(() => vi.fn())
vi.mock('../src/services/job/runIngestJob', () => ({ runIngestJob }))

const START = new Date('2026-10-19T03:00:00.050Z').getTime()
const mailbox = {
  label: 'Reports',
  server: 'imap.example.com',
  port: 993,
  username: 'dmarc@example.com',
  password: 'secret',
}

let settings: typeof SettingsService

/** Runs the scheduler's minute tick `minutes` after the start. */
const tickAt = async (minutes: number) => {
  vi.setSystemTime(START + minutes * 60_000)
  await jobs.get('* * * * *')?.()
}
const runsAfter = async (from: number, to: number) => {
  const started: number[] = []
  for (let minute = from; minute <= to; minute += 1) {
    const before = runIngestJob.mock.calls.length
    await tickAt(minute)
    if (runIngestJob.mock.calls.length > before) started.push(minute)
  }
  return started
}

beforeAll(async () => {
  vi.stubEnv('SECRET_KEY', 'this-is-a-32-character-test-key-AA')
  setupTestDb()
  db.runMigrations()
  settings = await import('@/services/settings')
  const { startScheduler } = await import('@/services/job')
  startScheduler()
})

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  db.getDb().delete(db.jobRuns).run()
  runIngestJob.mockReset()
  runIngestJob.mockImplementation(async () => {
    // The real job stores its start a moment after the tick.
    const runAt = new Date(Date.now() + 1500)
    db.getDb().insert(db.jobRuns).values({ runAt, success: true }).run()
    return Promise.resolve({
      processed: 0,
      ingested: 0,
      skipped: 0,
      errorCount: 0,
    })
  })
})

afterEach(() => {
  vi.useRealTimers()
})

it('polls a mailbox and an interval saved after boot, without a restart', async () => {
  expect(await runsAfter(0, 2)).toEqual([])

  settings.updateSettings({
    imapAccounts: [mailbox],
    ingestionIntervalMinutes: 15,
  })
  expect(await runsAfter(3, 40)).toEqual([3, 18, 33])

  settings.updateSettings({ ingestionIntervalMinutes: 5 })
  expect(await runsAfter(41, 50)).toEqual([41, 46])
})

it.each([
  [45, 180, [0, 45, 90, 135, 180]],
  [1440, 1500, [0, 1440]],
])('keeps an interval of %i minutes', async (interval, until, expected) => {
  settings.updateSettings({
    imapAccounts: [mailbox],
    ingestionIntervalMinutes: interval,
  })
  expect(await runsAfter(0, until)).toEqual(expected)
})

it('does not start a second run while one is running', async () => {
  settings.updateSettings({
    imapAccounts: [mailbox],
    ingestionIntervalMinutes: 5,
  })
  const { setPollStatusInDb } = await import('@/services/job')
  vi.setSystemTime(START)
  await setPollStatusInDb({ isRunning: true, lastCheck: new Date() })
  expect(await runsAfter(0, 1)).toEqual([])

  await setPollStatusInDb({ isRunning: false })
  expect(await runsAfter(2, 2)).toEqual([2])
})
