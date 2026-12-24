import type { ImapAccountUpdate } from '@/types/settings'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { setupTestDb } from './setup/setupTestDb'
import { unreadableMail } from './setup/unreadableMail'

const mailbox = (id: number, label: string): ImapAccountUpdate => ({
  id,
  label,
  server: 'imap.example.com',
  port: 993,
  username: `${label}@example.com`,
})

const KEPT = mailbox(1, 'kept')
const REMOVED = mailbox(2, 'removed')

describe('removing a mailbox that has processed mail', () => {
  const messageIdsLeft = async (): Promise<string[]> => {
    const { getDb, processedMessages } = await import('@/lib/db')
    return getDb()
      .select({ messageId: processedMessages.messageId })
      .from(processedMessages)
      .all()
      .map((row) => row.messageId)
  }

  beforeAll(async () => {
    setupTestDb()
    const { getDb, imapAccounts, jobPollEvents, jobRuns, runMigrations } =
      await import('@/lib/db')
    runMigrations()
    const db = getDb()
    db.insert(jobRuns)
      .values({
        runAt: new Date(),
        success: true,
        processed: 2,
        ingested: 2,
      })
      .run()
    const { insertProcessedMessage, insertUnparsedMessage } =
      await import('@/services/processed-messages')
    for (const { id = 0, label } of [KEPT, REMOVED]) {
      db.insert(imapAccounts).values({ id, label }).run()
      await insertProcessedMessage(id, `<${label}@example.com>`, 1)
      insertUnparsedMessage(
        unreadableMail(id, `<${label}-unread@example.com>`, Buffer.from('x')),
      )
      db.insert(jobPollEvents)
        .values({
          jobRunId: 1,
          imapAccountId: id,
          messageUid: '1',
          step: 'done',
          createdAt: new Date(),
        })
        .run()
    }
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('changes nothing when another mailbox of the payload is refused', async () => {
    vi.stubEnv('SECRET_KEY', '')
    const { updateSettings } = await import('@/services/settings')

    expect(() => {
      updateSettings({
        projectName: 'Renamed',
        imapAccounts: [{ ...KEPT, password: 'new' }],
      })
    }).toThrow('SECRET_KEY')

    const { appSettings, getDb } = await import('@/lib/db')
    const stored = getDb().select().from(appSettings).get()
    expect(stored?.projectName).not.toBe('Renamed')
    expect(await messageIdsLeft()).toHaveLength(2)
  })

  it('removes it with its message records and keeps the other', async () => {
    const { updateSettings } = await import('@/services/settings')

    updateSettings({ imapAccounts: [KEPT] })

    const {
      getDb,
      imapAccounts,
      jobPollEvents,
      unparsedMessageParts,
      unparsedMessages,
    } = await import('@/lib/db')
    const db = getDb()
    expect(
      db
        .select()
        .from(imapAccounts)
        .all()
        .map((row) => row.id),
    ).toEqual([1])
    expect(await messageIdsLeft()).toEqual(['<kept@example.com>'])
    for (const table of [jobPollEvents, unparsedMessages]) {
      expect(
        db
          .select()
          .from(table)
          .all()
          .map((row) => row.imapAccountId),
      ).toEqual([1])
    }
    expect(db.select().from(unparsedMessageParts).all()).toHaveLength(1)
  })
})
