import type { IngestActivityPoint } from '@/types/ingest'
import { ingestTotalsDeltas, jobRunDurationMs } from '@/utils/ingest'
import { beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { setupTestDb } from './setup/setupTestDb'

const NOW = new Date('2026-10-31T12:00:00Z')
const DAY_MS = 86_400_000
const daysAgo = (days: number) => new Date(NOW.getTime() - days * DAY_MS)
const seconds = (date: Date, n: number) => new Date(date.getTime() + n * 1000)

const point = (processed: number, ingested: number): IngestActivityPoint => ({
  date: '2026-10-31',
  successfulRuns: 1,
  failedRuns: 0,
  processed,
  ingested,
  errors: 0,
})

describe('ingest run duration and previous window', () => {
  beforeAll(async () => {
    setupTestDb()
    const { runMigrations } = await import('@/lib/db')
    runMigrations()
    await import('@/services/ingest')
  })

  beforeEach(async () => {
    const { getDb, jobRuns, pollStatus } = await import('@/lib/db')
    getDb().delete(pollStatus).run()
    getDb().delete(jobRuns).run()
  })

  async function addRun(values: Record<string, unknown>): Promise<number> {
    const { getDb, jobRuns } = await import('@/lib/db')
    return getDb()
      .insert(jobRuns)
      .values({ runAt: NOW, success: true, ...values })
      .returning({ id: jobRuns.id })
      .get().id
  }

  it('gives a finished run its duration, failed or not', async () => {
    const { getJobRunHistory } = await import('@/services/job')
    await addRun({ completedAt: seconds(NOW, 72) })
    await addRun({
      runAt: daysAgo(1),
      completedAt: seconds(daysAgo(1), 5),
      success: false,
      errorCount: 1,
      errorSummary: 'connection refused',
    })
    const runs = await getJobRunHistory()
    expect(runs.map((r) => r.durationMs)).toEqual([72_000, 5_000])
  })

  it('gives a run without an end no duration', async () => {
    const { getJobRunHistory } = await import('@/services/job')
    const { queryLastRunHealth } =
      await import('../src/services/ingest/queryLastRunHealth')
    await addRun({})
    expect((await getJobRunHistory())[0]?.durationMs).toBeNull()
    expect((await queryLastRunHealth()).lastDurationMs).toBeNull()
  })

  it('does not count the wait for recovery as the time a crash took', async () => {
    const { getDb, pollStatus } = await import('@/lib/db')
    const { getJobRunHistory, getPollStatusFromDb } =
      await import('@/services/job')
    const id = await addRun({ runAt: daysAgo(1) })
    getDb()
      .insert(pollStatus)
      .values({
        id: 1,
        isRunning: true,
        // The heartbeat is compared with the real clock.
        lastCheck: new Date(Date.now() - DAY_MS),
        activeJobRunId: id,
      })
      .run()
    expect((await getPollStatusFromDb()).isRunning).toBe(false)

    const [run] = await getJobRunHistory()
    expect(run).toMatchObject({ success: false, errorCount: 1 })
    expect(run?.durationMs).toBeNull()
    expect(run?.errorSummary).toContain('never completed')
  })

  it('distrusts the end of crashes recovered before this was recorded', () => {
    const run = { runAt: NOW, completedAt: seconds(NOW, 9000) }
    expect(
      jobRunDurationMs({ ...run, success: false, errorSummary: null }),
    ).toBeNull()
  })

  it('has no duration when the clock went back during the run', () => {
    expect(
      jobRunDurationMs({
        runAt: NOW,
        completedAt: seconds(NOW, -60),
        success: true,
        errorSummary: null,
      }),
    ).toBeNull()
  })

  it('splits the two windows without gap or overlap', async () => {
    const { getIngestActivity, getPreviousIngestTotals } =
      await import('@/services/job')
    // Whole UTC days: the window starts at midnight 29 days before today.
    const start = new Date(daysAgo(29).setUTCHours(0, 0, 0, 0))
    const before = seconds(start, -30 * 86_400)
    await addRun({
      runAt: seconds(before, -1),
      processed: 1000,
      ingested: 1000,
    })
    await addRun({ runAt: before, processed: 4, ingested: 2 })
    await addRun({ runAt: seconds(start, -1), processed: 6, ingested: 3 })
    await addRun({ runAt: start, processed: 20, ingested: 10 })

    const previous = await getPreviousIngestTotals(30, NOW)
    expect(previous).toEqual({ processed: 10, ingested: 5 })
    const activity = await getIngestActivity(30, NOW)
    expect(ingestTotalsDeltas(activity, previous)).toEqual({
      processed: '+100.0%',
      ingested: '+100.0%',
    })
  })

  it('has no baseline when the history starts inside the window', async () => {
    const { getPreviousIngestTotals } = await import('@/services/job')
    await addRun({ runAt: daysAgo(35), processed: 4, ingested: 2 })
    expect(await getPreviousIngestTotals(30, NOW)).toBeNull()
  })

  it('has no change for a window without runs or a baseline of zero', () => {
    const none = { processed: null, ingested: null }
    const previous = { processed: 10, ingested: 5 }
    expect(ingestTotalsDeltas([], previous)).toEqual(none)
    expect(ingestTotalsDeltas([point(3, 2)], null)).toEqual(none)
    expect(
      ingestTotalsDeltas([point(3, 2)], { processed: 0, ingested: 0 }),
    ).toEqual(none)
  })
})
