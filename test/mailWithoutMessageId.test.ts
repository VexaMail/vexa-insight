import * as db from '@/lib/db'
import { beforeAll, beforeEach, expect, it, vi } from 'vitest'
import { FakeImapServer } from './setup/FakeImapServer'
import { setupTestDb } from './setup/setupTestDb'
import { testMailbox } from './setup/testMailbox'
import { zippedReport } from './setup/zippedReport'

const server = new FakeImapServer()
vi.mock('../src/services/imap/createClient', () => ({
  createClient: () => server.createClient(),
}))

const poll = async () => {
  const { runFetchAndIngest } = await import('@/services/imap')
  const mailbox = testMailbox({
    fetchIncludeAllFolders: true,
    moveToTrashAfterProcess: true,
  })
  return runFetchAndIngest(7, mailbox, mailbox)
}
const storedReports = () =>
  db
    .getDb()
    .select({ id: db.rawReports.reportId })
    .from(db.rawReports)
    .all()
    .map((row) => row.id)
    .sort()
const mail = (reportId: string, messageId?: string) => ({
  uid: 5,
  parts: { '1': zippedReport(reportId) },
  ...(messageId === undefined ? {} : { messageId }),
})

beforeAll(() => {
  setupTestDb()
  db.runMigrations()
  db.getDb().insert(db.imapAccounts).values({ id: 1, label: 'test' }).run()
})

beforeEach(() => {
  const d = db.getDb()
  d.delete(db.processedMessages).run()
  d.delete(db.normalizedEvents).run()
  d.delete(db.rawReports).run()
})

it.each([
  ['no Message-ID', undefined],
  ['an empty Message-ID', ' '],
])(
  'reads mails with %s that share a UID across folders',
  async (_, messageId) => {
    server.reset({
      INBOX: { mails: [mail('first', messageId)] },
      DMARC: { mails: [mail('second', messageId)] },
      Trash: { mails: [], specialUse: '\\Trash' },
    })

    expect(await poll()).toMatchObject({ ingested: 2, errors: [] })
    expect(storedReports()).toEqual(['first', 'second'])
  },
)

it('reads a mail whose UID was given out again under a new UIDVALIDITY', async () => {
  server.reset({ INBOX: { mails: [mail('before')], uidValidity: 1n } })
  await poll()
  server.reset({ INBOX: { mails: [mail('after')], uidValidity: 2n } })
  await poll()
  expect(storedReports()).toEqual(['after', 'before'])

  await poll()
  expect(server.downloads).toEqual(['INBOX/5'])
})
