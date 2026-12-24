import * as db from '@/lib/db'
import { readKeptMail } from '@/services/imap'
import {
  clearUnparsedMessages,
  getProcessedMessageIdsByMessageIds,
  insertUnparsedMessage,
  listUnreadableMail,
} from '@/services/processed-messages'
import type * as Reports from '@/services/reports'
import type { IngestOneAttachmentResult } from '@/types/reports'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { buildZip } from './setup/buildZip'
import { setupTestDb } from './setup/setupTestDb'
import { unreadableMail } from './setup/unreadableMail'

const failIngest = vi.hoisted(() =>
  vi.fn<() => IngestOneAttachmentResult | null>(() => null),
)
vi.mock('@/services/reports', async (importOriginal) => {
  const original = await importOriginal<typeof Reports>()
  return {
    ...original,
    ingestOneAttachment: async (
      ...args: Parameters<typeof original.ingestOneAttachment>
    ) => failIngest() ?? original.ingestOneAttachment(...args),
  }
})

const MID = '<kept@example.com>'
const ACCOUNT = 1
const KEPT_LIMIT = 2 * 1024 * 1024
const reportZip = buildZip([
  {
    name: 'report.xml',
    content: readFileSync(
      path.join(__dirname, 'fixtures/dmarc/aligned-dmarc-outcome.xml'),
    ),
  },
])
const keep = (content: Buffer | null, messageId = MID) => {
  insertUnparsedMessage(unreadableMail(ACCOUNT, messageId, content))
}
const updateApp = () => {
  db.getDb().update(db.unparsedMessages).set({ appVersion: '0.0.1' }).run()
}
const isProcessed = async () =>
  (await getProcessedMessageIdsByMessageIds(ACCOUNT, [MID])).has(MID)

beforeAll(() => {
  setupTestDb()
  db.runMigrations()
  db.getDb().insert(db.imapAccounts).values({ id: 1, label: 'Reports' }).run()
})

beforeEach(() => {
  const d = db.getDb()
  d.delete(db.unparsedMessages).run()
  d.delete(db.processedMessages).run()
  d.delete(db.normalizedEvents).run()
  d.delete(db.rawReports).run()
  failIngest.mockReset()
  failIngest.mockReturnValue(null)
})

describe('readKeptMail', () => {
  it('stores the reports of mail a new version can read, once', async () => {
    keep(reportZip)
    expect(await readKeptMail(true)).toMatchObject({ read: 0, unreadable: 0 })

    updateApp()
    expect(await readKeptMail(true)).toEqual({
      read: 1,
      unreadable: 0,
      ingested: 1,
      skipped: 0,
      errors: [],
    })

    expect(db.getDb().select().from(db.rawReports).all()).toHaveLength(1)
    expect(await isProcessed()).toBe(true)
    expect(listUnreadableMail()).toEqual([])
    expect(db.getDb().select().from(db.unparsedMessageParts).all()).toEqual([])
  })

  it('tries mail it still cannot read once per version', async () => {
    keep(Buffer.from('hello'))
    updateApp()
    expect(await readKeptMail(true)).toMatchObject({ read: 0, unreadable: 1 })
    expect(await readKeptMail(true)).toMatchObject({ read: 0, unreadable: 0 })
    expect(await readKeptMail(false)).toMatchObject({ read: 0, unreadable: 1 })
    expect(listUnreadableMail()).toHaveLength(1)
  })

  it('keeps the mail for the next try when storing its report fails', async () => {
    keep(reportZip)
    updateApp()
    failIngest.mockReturnValue({ ingested: false, error: 'disk full' })
    const failed = await readKeptMail(true)
    expect(failed.read).toBe(0)
    expect(failed.errors).toHaveLength(1)
    expect(await isProcessed()).toBe(false)

    failIngest.mockReturnValue(null)
    expect(await readKeptMail(true)).toMatchObject({ read: 1, errors: [] })
  })
})

describe('what is kept', () => {
  it('lists each mail and whether its attachments are stored', () => {
    keep(Buffer.from('hello'))
    keep(null, '<empty@example.com>')
    keep(Buffer.alloc(KEPT_LIMIT + 1), '<large@example.com>')
    const listed = listUnreadableMail()
    expect(listed.map((mail) => mail.isKept)).toEqual([false, false, true])
    expect(listed[2]).toMatchObject({
      subject: 'Report Domain: example.com',
      emailDate: '2026-01-15T12:00:00.000Z',
      accountLabel: 'Reports',
    })
  })

  it('stops keeping attachments at the total limit', () => {
    for (let i = 0; i < 51; i += 1) {
      keep(Buffer.alloc(KEPT_LIMIT), `<${String(i)}@example.com>`)
    }
    const kept = listUnreadableMail().filter((mail) => mail.isKept)
    expect(kept).toHaveLength(50)
  })

  it('a full rescan forgets only what is not stored', async () => {
    keep(Buffer.from('hello'))
    keep(null, '<empty@example.com>')
    clearUnparsedMessages()
    expect(listUnreadableMail().map((mail) => mail.isKept)).toEqual([true])
    expect(await readKeptMail(true)).toMatchObject({ unreadable: 1 })
  })
})
