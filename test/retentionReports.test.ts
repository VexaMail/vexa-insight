import { REPORT_PRUNE_BATCH_SIZE } from '@/constants/retention'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { addRetentionReport } from './setup/addRetentionReport'
import { endOfRetentionDay } from './setup/endOfRetentionDay'
import { resetRetentionTables } from './setup/resetRetentionTables'
import { RETENTION_NOW } from './setup/retentionNow'
import { setRetention } from './setup/setRetention'
import { setupTestDb } from './setup/setupTestDb'

async function reportIds() {
  const { getDb, rawReports } = await import('@/lib/db')
  return getDb()
    .select({ id: rawReports.reportId })
    .from(rawReports)
    .all()
    .map((row) => row.id)
    .sort()
}

describe('report retention', () => {
  beforeAll(async () => {
    setupTestDb()
    const { runMigrations } = await import('@/lib/db')
    runMigrations()
    await import('@/services/retention')
    await import('@/services/settings')
    await import('@/services/timeline')
  })

  beforeEach(resetRetentionTables)

  it('keeps reports of any age by default', async () => {
    const { pruneTables } = await import('@/services/retention')
    await addRetentionReport('ancient', 4000)

    const result = await pruneTables(RETENTION_NOW)

    expect(result.reports).toBe(0)
    expect(await reportIds()).toEqual(['ancient'])
  })

  it('prunes reports by whole days and keeps the totals in step', async () => {
    const { pruneTables } = await import('@/services/retention')
    const { rebuildEventRollup } = await import('@/services/reports')
    const db = await import('@/lib/db')
    const readRollup = () => db.getDb().select().from(db.eventRollupDaily).all()
    await setRetention({ retentionReportsDays: 90 })
    await addRetentionReport('past', 91)
    await addRetentionReport('edge', 90)
    await addRetentionReport('recent', 1)
    await rebuildEventRollup()

    const result = await pruneTables(RETENTION_NOW)

    expect(result.reports).toBe(1)
    expect(await reportIds()).toEqual(['edge', 'recent'])
    expect(
      db.getDb().select().from(db.normalizedEventDkimResults).all(),
    ).toHaveLength(2)
    const pruned = readRollup()
    expect(pruned).toHaveLength(2)
    await rebuildEventRollup()
    expect(readRollup()).toEqual(pruned)
  })

  it('prunes more reports than fit in one batch', async () => {
    const { pruneTables } = await import('@/services/retention')
    await setRetention({ retentionReportsDays: 90 })
    const total = REPORT_PRUNE_BATCH_SIZE + 1
    for (let i = 0; i < total; i += 1)
      await addRetentionReport(`r${String(i)}`, 200)

    expect((await pruneTables(RETENTION_NOW)).reports).toBe(total)
    expect(await reportIds()).toEqual([])
  })

  it('prunes TLS and failure reports with the reports', async () => {
    const { pruneTables } = await import('@/services/retention')
    const db = await import('@/lib/db')
    await setRetention({ retentionReportsDays: 90 })
    for (const age of [91, 90]) {
      db.getDb()
        .insert(db.tlsReports)
        .values({
          reportId: `tls-${String(age)}`,
          orgName: 'Example Receiver',
          beginDate: endOfRetentionDay(age) - 86_399,
          endDate: endOfRetentionDay(age),
          rawJson: '{}',
          ingestedAt: RETENTION_NOW,
        })
        .run()
      db.getDb()
        .insert(db.forensicReports)
        .values({
          reportedDomain: 'example.com',
          feedbackType: 'auth-failure',
          arrivalDate: endOfRetentionDay(age),
          sourceMessageId: `<ruf-${String(age)}@example.com>`,
          ingestedAt: RETENTION_NOW,
        })
        .run()
    }

    const result = await pruneTables(RETENTION_NOW)

    expect(result.tlsReports).toBe(1)
    expect(result.forensicReports).toBe(1)
  })

  it('does not call a source new because its older reports are gone', async () => {
    const { getNewSourceEvents } =
      await import('../src/services/timeline/getNewSourceEvents')
    vi.useFakeTimers({ now: RETENTION_NOW, toFake: ['Date'] })
    const since = endOfRetentionDay(90)
    await addRetentionReport('first-kept', 85)

    await setRetention({})
    expect(await getNewSourceEvents('example.com', since)).toHaveLength(1)
    await setRetention({ retentionReportsDays: 90 })
    expect(await getNewSourceEvents('example.com', since)).toHaveLength(0)
    vi.useRealTimers()
  })
})
