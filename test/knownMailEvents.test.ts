import * as db from '@/lib/db'
import type { ImapAccountConfig } from '@/types/config'
import { beforeAll, beforeEach, expect, it, vi } from 'vitest'
import { queryMailboxHealth } from '../src/services/ingest/queryMailboxHealth'
import { FakeImapServer } from './setup/FakeImapServer'
import { setupTestDb } from './setup/setupTestDb'
import { testMailbox } from './setup/testMailbox'
import { zippedReport } from './setup/zippedReport'

const server = new FakeImapServer()
vi.mock('../src/services/imap/createClient', () => ({
  createClient: () => server.createClient(),
}))
const mailboxes: ImapAccountConfig[] = []
vi.mock('@/services/config', () => ({
  getConfig: () => ({ ingestionDaysBack: 30, imapAccounts: mailboxes }),
}))

const events = () => db.getDb().select().from(db.jobPollEvents).all()
const poll = async (options: Partial<ImapAccountConfig>) => {
  mailboxes.splice(0, mailboxes.length, testMailbox(options))
  const { runIngestJob } = await import('@/services/job')
  await runIngestJob()
}

beforeAll(() => {
  setupTestDb()
  db.runMigrations()
  db.getDb().insert(db.imapAccounts).values({ id: 1, label: 'test' }).run()
})

beforeEach(async () => {
  const d = db.getDb()
  d.delete(db.jobPollEvents).run()
  d.delete(db.processedMessages).run()
  d.delete(db.normalizedEvents).run()
  d.delete(db.rawReports).run()
  server.reset({
    INBOX: {
      mails: [1, 2, 3].map((uid) => ({
        uid,
        messageId: `<${String(uid)}@example.com>`,
        parts: { '1': zippedReport(`report-${String(uid)}`) },
      })),
    },
    Trash: { mails: [], specialUse: '\\Trash' },
  })
  await poll({})
  d.delete(db.jobPollEvents).run()
})

it('logs one event for all known mail of a poll, which shows the mailbox answers', async () => {
  await poll({ markAsReadAfterProcess: true })

  expect(events()).toMatchObject([
    {
      step: 'already_processed',
      messageLabel: '3 messages processed before',
      error: null,
    },
  ])
  const [mailbox] = await queryMailboxHealth()
  expect(mailbox?.lastSuccessAt).not.toBeNull()
})

it('marks known mail as read once', async () => {
  await poll({ markAsReadAfterProcess: true })
  await poll({ markAsReadAfterProcess: true })
  expect(server.markedRead).toEqual(['INBOX/1', 'INBOX/2', 'INBOX/3'])
})

it('still moves known mail that an earlier poll left in place', async () => {
  await poll({ moveToTrashAfterProcess: true })
  expect(server.moves).toHaveLength(3)
})
