import { settingsUpdateSchema } from '@/utils/validation'
import { beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { endOfRetentionDay } from './setup/endOfRetentionDay'
import { resetRetentionTables } from './setup/resetRetentionTables'
import { RETENTION_NOW } from './setup/retentionNow'
import { setRetention } from './setup/setRetention'
import { setupTestDb } from './setup/setupTestDb'

const dateAt = (ageDays: number) => new Date(endOfRetentionDay(ageDays) * 1000)

describe('retention settings', () => {
  beforeAll(async () => {
    setupTestDb()
    const { runMigrations } = await import('@/lib/db')
    runMigrations()
    await import('@/services/retention')
    await import('@/services/settings')
  })

  beforeEach(resetRetentionTables)

  it('prunes the audit log only when a limit is set', async () => {
    const { pruneTables } = await import('@/services/retention')
    const { auditLog, getDb } = await import('@/lib/db')
    getDb()
      .insert(auditLog)
      .values([
        { id: 'old', ts: dateAt(91), action: 'login' },
        { id: 'kept', ts: dateAt(90), action: 'login' },
      ])
      .run()

    await setRetention({})
    expect((await pruneTables(RETENTION_NOW)).auditEvents).toBe(0)
    await setRetention({ retentionAuditLogDays: 90 })
    expect((await pruneTables(RETENTION_NOW)).auditEvents).toBe(1)
  })

  it('never forgets a mail the ingestion window can still reach', async () => {
    const { pruneTables } = await import('@/services/retention')
    const { getDb, imapAccounts, processedMessages } = await import('@/lib/db')
    getDb()
      .insert(imapAccounts)
      .values({
        id: 1,
        server: 'imap.example.com',
        port: 993,
        username: 'reports@example.com',
        password: 'placeholder',
        sortOrder: 0,
      })
      .run()
    getDb()
      .insert(processedMessages)
      .values(
        [370, 364, 100].map((age) => ({
          imapAccountId: 1,
          messageId: `<${String(age)}@example.com>`,
          processedAt: dateAt(age),
        })),
      )
      .run()

    await setRetention({
      retentionProcessedMessagesDays: 90,
      ingestionDaysBack: 365,
    })
    expect((await pruneTables(RETENTION_NOW)).processedMessages).toBe(1)
    await setRetention({ retentionProcessedMessagesDays: 90 })
    expect((await pruneTables(RETENTION_NOW)).processedMessages).toBe(2)
  })

  it('stores what the settings page sends and reads it back', async () => {
    const { getSettingsPublic } = await import('@/services/settings')
    await setRetention({ retentionReportsDays: 365 })
    expect(getSettingsPublic()).toMatchObject({
      retentionReportsDays: 365,
      retentionAuditLogDays: 0,
      retentionPollEventsDays: 90,
    })
  })

  it('accepts 0 or 90 days to ten years', () => {
    const accepts = (retentionReportsDays: number) =>
      settingsUpdateSchema.safeParse({ retentionReportsDays }).success
    expect([0, 90, 3650].map(accepts)).toEqual([true, true, true])
    expect([-1, 1, 89, 90.5, 3651].map(accepts)).toEqual(
      Array.from({ length: 5 }, () => false),
    )
  })
})
