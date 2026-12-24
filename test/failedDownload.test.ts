import * as db from '@/lib/db'
import type { ImapAccountConfig } from '@/types/config'
import { beforeAll, beforeEach, expect, it, vi } from 'vitest'
import { FakeImapServer } from './setup/FakeImapServer'
import { setupTestDb } from './setup/setupTestDb'
import { testMailbox } from './setup/testMailbox'
import { zippedReport } from './setup/zippedReport'

const server = new FakeImapServer()
vi.mock('../src/services/imap/createClient', () => ({
  createClient: () => server.createClient(),
}))
const mailboxes: ImapAccountConfig[] = [
  testMailbox({ fetchIncludeAllFolders: true }),
]
vi.mock('@/services/config', () => ({
  getConfig: () => ({ ingestionDaysBack: 30, imapAccounts: mailboxes }),
}))
const dispatch = vi.hoisted(() => vi.fn())
vi.mock('@/services/notifications', () => ({ fireAndForgetDispatch: dispatch }))

const refusal = () =>
  Object.assign(new Error('Command failed'), { responseStatus: 'NO' })
const lost = () =>
  Object.assign(new Error('Connection not available'), { code: 'NoConnection' })
const mail = (uid: number, downloadError?: Error) => ({
  uid,
  messageId: `<${String(uid)}@example.com>`,
  parts: { '1': zippedReport(`report-${String(uid)}`) },
  ...(downloadError ? { downloadError } : {}),
})

const poll = async () => {
  const { runIngestJob } = await import('@/services/job')
  await runIngestJob()
  const run = db.getDb().select().from(db.jobRuns).all().at(-1)
  return {
    success: run?.success,
    ingested: run?.ingested,
    errors: run?.errorSummary?.split('\n') ?? [],
  }
}

beforeAll(() => {
  setupTestDb()
  db.runMigrations()
  db.getDb().insert(db.imapAccounts).values({ id: 1, label: 'test' }).run()
  vi.spyOn(console, 'error').mockImplementation(() => undefined)
})

beforeEach(() => {
  dispatch.mockReset()
  const d = db.getDb()
  d.delete(db.processedMessages).run()
  d.delete(db.normalizedEvents).run()
  d.delete(db.rawReports).run()
})

it('fails the run and alerts for a message that could not be downloaded', async () => {
  server.reset({ INBOX: { mails: [mail(1, refusal()), mail(2)] } })

  expect(await poll()).toEqual({
    success: false,
    ingested: 1,
    errors: [
      'message <1@example.com> (uid 1 in INBOX) left in place for the next poll: Command failed',
    ],
  })
  expect(dispatch).toHaveBeenCalledWith('ingest.failed', expect.anything())
})

it('ends the folder with one error when the connection is lost', async () => {
  server.reset({
    INBOX: { mails: [mail(1, lost()), mail(2, lost()), mail(3, lost())] },
    DMARC: { mails: [mail(4)] },
  })

  expect(await poll()).toEqual({
    success: false,
    ingested: 1,
    errors: ['folder INBOX could not be read: Connection not available'],
  })
  expect(server.downloads).toEqual(['INBOX/1', 'DMARC/4'])
})

it.each([
  [
    'the envelopes',
    { fetchError: refusal() },
    '1 messages in INBOX could not be listed: Command failed',
  ],
  [
    'a search',
    { searchFails: true },
    'folder INBOX could not be read: the mail server refused to search',
  ],
])(
  'fails the run when the server refuses %s',
  async (_name, failure, error) => {
    server.reset({
      INBOX: { mails: [mail(1)], ...failure },
      DMARC: { mails: [mail(4)] },
    })
    expect(await poll()).toEqual({
      success: false,
      ingested: 1,
      errors: [error],
    })
  },
)
