import * as db from '@/lib/db'
import { listUnreadableMail } from '@/services/processed-messages'
import { MAX_ENCODED_PART_SIZE } from '@/utils/imap'
import { beforeAll, beforeEach, expect, it, vi } from 'vitest'
import { FakeImapServer } from './setup/FakeImapServer'
import type { FakeMail } from './setup/FakeMail'
import { setupTestDb } from './setup/setupTestDb'
import { testMailbox } from './setup/testMailbox'
import { zippedReport } from './setup/zippedReport'

const server = new FakeImapServer()
vi.mock('../src/services/imap/createClient', () => ({
  createClient: () => server.createClient(),
}))

const deliver = (mail: Omit<FakeMail, 'uid' | 'messageId'>) => {
  server.reset({
    INBOX: { mails: [{ uid: 1, messageId: '<two@example.com>', ...mail }] },
    Trash: { mails: [], specialUse: '\\Trash' },
  })
}
const poll = async () => {
  const { runFetchAndIngest } = await import('@/services/imap')
  const mailbox = testMailbox({ moveToTrashAfterProcess: true })
  return runFetchAndIngest(7, mailbox, mailbox)
}
const updateApp = () => {
  db.getDb().update(db.unparsedMessages).set({ appVersion: '0.0.1' }).run()
}
const reportCount = () => db.getDb().select().from(db.rawReports).all().length

beforeAll(() => {
  setupTestDb()
  db.runMigrations()
  db.getDb().insert(db.imapAccounts).values({ id: 1, label: 'test' }).run()
  vi.spyOn(console, 'warn').mockImplementation(() => undefined)
})

beforeEach(() => {
  const d = db.getDb()
  d.delete(db.unparsedMessages).run()
  d.delete(db.processedMessages).run()
  d.delete(db.normalizedEvents).run()
  d.delete(db.rawReports).run()
})

it('stores what arrived and retries the mail for the attachment that did not', async () => {
  const parts: FakeMail['parts'] = { '1': zippedReport('one'), '2': null }
  deliver({ parts })

  expect(await poll()).toMatchObject({
    ingested: 1,
    errors: [
      expect.stringContaining(
        'the mail server returned no content for part 2',
      ) as string,
    ],
  })
  expect(server.moves).toEqual([])
  expect(listUnreadableMail()).toEqual([])

  parts['2'] = zippedReport('two')
  expect(await poll()).toMatchObject({ ingested: 1, skipped: 1, errors: [] })
  expect(reportCount()).toBe(2)
  expect(server.moves).toEqual(['INBOX/1 -> Trash'])
})

it.each([
  [
    'corrupt',
    { parts: { '1': zippedReport('one'), '2': Buffer.from('not a zip') } },
    true,
  ],
  [
    'too large',
    {
      parts: { '1': zippedReport('one'), '2': zippedReport('two') },
      sizes: { '2': MAX_ENCODED_PART_SIZE },
    },
    false,
  ],
])(
  'keeps a mail in place and lists it when an attachment is %s',
  async (_name, mail, isKept) => {
    deliver(mail)

    expect(await poll()).toMatchObject({ ingested: 1, errors: [] })
    expect(await poll()).toMatchObject({ processed: 0, errors: [] })

    expect(server.downloads).toHaveLength(1)
    expect(server.moves).toEqual([])
    expect(listUnreadableMail()).toMatchObject([{ isKept }])
  },
)

it('lists a mail whose only attachment is too large to download', async () => {
  deliver({
    parts: { '1': zippedReport('one') },
    sizes: { '1': MAX_ENCODED_PART_SIZE + 1 },
  })
  await poll()
  expect(server.downloads).toEqual([])
  expect(listUnreadableMail()).toHaveLength(1)
})

it('does not file the mail after an update that reads only some of the rest', async () => {
  const { insertUnparsedMessage } =
    await import('@/services/processed-messages')
  const { readKeptMail } = await import('@/services/imap')
  const zip = (partId: string) => ({
    type: 'application/zip',
    partId,
    size: 500,
    parameters: { name: `example.com!example.org!1!${partId}.zip` },
  })
  insertUnparsedMessage({
    imapAccountId: 1,
    messageId: '<two@example.com>',
    subject: 'Report Domain: example.com',
    emailDate: undefined,
    bodyStructure: {
      type: 'multipart/mixed',
      childNodes: [zip('1'), zip('2')],
    },
    parts: {
      '1': { content: zippedReport('one') },
      '2': { content: Buffer.from('not a zip') },
    },
  })
  updateApp()

  expect(await readKeptMail(true)).toMatchObject({ read: 1, ingested: 1 })
  expect(await readKeptMail(false)).toMatchObject({ read: 0, unreadable: 1 })
  expect(listUnreadableMail()).toHaveLength(1)
  expect(db.getDb().select().from(db.processedMessages).all()).toEqual([])
})
