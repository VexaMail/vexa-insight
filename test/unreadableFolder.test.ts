import * as db from '@/lib/db'
import type { FetchAndIngestResult } from '@/types/imap'
import { beforeAll, beforeEach, expect, it, vi } from 'vitest'
import { FakeImapServer } from './setup/FakeImapServer'
import { setupTestDb } from './setup/setupTestDb'
import { testMailbox } from './setup/testMailbox'
import { zippedReport } from './setup/zippedReport'

const server = new FakeImapServer()
vi.mock('../src/services/imap/createClient', () => ({
  createClient: () => server.createClient(),
}))

const refusal = () =>
  Object.assign(new Error('Command failed'), { responseStatus: 'NO' })
const folderWith = (name: string) => ({
  mails: [
    {
      uid: 1,
      messageId: `<${name}@example.com>`,
      parts: { '1': zippedReport(name) },
    },
  ],
})

const poll = async (): Promise<FetchAndIngestResult> => {
  const { runFetchAndIngest } = await import('@/services/imap')
  const mailbox = testMailbox({ fetchIncludeAllFolders: true })
  return runFetchAndIngest(7, mailbox, mailbox)
}

beforeAll(() => {
  setupTestDb()
  db.runMigrations()
  db.getDb().insert(db.imapAccounts).values({ id: 1, label: 'test' }).run()
  vi.spyOn(console, 'error').mockImplementation(() => undefined)
})

beforeEach(() => {
  const d = db.getDb()
  d.delete(db.processedMessages).run()
  d.delete(db.normalizedEvents).run()
  d.delete(db.rawReports).run()
})

it('never opens a folder that is only a container', async () => {
  server.reset({
    INBOX: folderWith('inbox'),
    '[Gmail]': { mails: [], flags: ['\\Noselect'], openError: refusal() },
    DMARC: folderWith('dmarc'),
  })
  expect(await poll()).toMatchObject({ ingested: 2, errors: [] })
})

it('reads the other folders when one cannot be opened', async () => {
  server.reset({
    INBOX: folderWith('inbox'),
    Private: { ...folderWith('private'), openError: refusal() },
    DMARC: folderWith('dmarc'),
  })
  expect(await poll()).toMatchObject({
    ingested: 2,
    errors: ['folder Private could not be read: Command failed'],
  })
})

it('keeps the counts of an account whose server went away', async () => {
  const lost = Object.assign(new Error('Connection not available'), {
    code: 'NoConnection',
  })
  server.reset({
    INBOX: folderWith('inbox'),
    DMARC: { ...folderWith('dmarc'), openError: lost },
    Later: folderWith('later'),
  })
  expect(await poll()).toMatchObject({
    processed: 1,
    ingested: 1,
    errors: ['Connection not available'],
  })
})
