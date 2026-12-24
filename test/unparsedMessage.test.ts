import type { ImapAccountConfig } from '@/types/config'
import type { DownloadedPartsResult } from '@/types/imap'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { setupTestDb } from './setup/setupTestDb'

const MESSAGE_ID = '<not-a-report@example.com>'
const UID = 42

const downloadMany = vi.fn<() => Promise<DownloadedPartsResult>>()
const messageMove = vi.fn(async () => Promise.resolve(undefined))
const messageFlagsAdd = vi.fn(async () => Promise.resolve(undefined))

const zipStructure = {
  type: 'application/zip',
  partId: '2',
  parameters: { name: 'example.com!example.org!1!2.zip' },
}
const failureReportStructure = {
  type: 'multipart/report',
  partId: null,
  parameters: { 'report-type': 'feedback-report' },
  childNodes: [{ type: 'message/feedback-report', partId: '2', size: 10 }],
}
let bodyStructure: object = zipStructure

vi.mock('../src/services/imap/createClient', () => ({
  createClient: () => ({
    connect: async () => Promise.resolve(undefined),
    logout: async () => Promise.resolve(undefined),
    list: async () =>
      Promise.resolve([
        { path: 'INBOX' },
        { path: 'INBOX.Trash', specialUse: '\\Trash' },
      ]),
    getMailboxLock: async () => Promise.resolve({ release: vi.fn() }),
    search: async () => Promise.resolve([UID]),
    fetch: () => [
      {
        uid: UID,
        envelope: {
          messageId: MESSAGE_ID,
          subject: 'Report Domain: example.com',
          date: new Date('2026-01-15T12:00:00Z'),
        },
        bodyStructure,
      },
    ],
    downloadMany,
    messageMove,
    messageFlagsAdd,
  }),
}))

describe('report mail that cannot be read', () => {
  let accountId = 0

  const poll = async (): Promise<string[]> => {
    const steps: string[] = []
    const settings = {
      postProcessAction: 'none',
      postProcessFolder: null,
      fetchIncludeTrash: false,
      fetchIncludeAllFolders: false,
      moveToTrashAfterProcess: true,
      markAsReadAfterProcess: true,
    } as const
    const account: ImapAccountConfig = {
      id: accountId,
      server: 'imap.example.com',
      port: 993,
      username: 'dmarc@example.com',
      password: 'secret',
      ...settings,
    }
    const { runFetchAndIngest } = await import('@/services/imap')
    await runFetchAndIngest(7, account, {
      ...settings,
      onEmailProgress: async ({ step }) => {
        steps.push(step)
        return Promise.resolve()
      },
    })
    return steps
  }

  beforeAll(async () => {
    setupTestDb()
    const { getDb, imapAccounts, runMigrations } = await import('@/lib/db')
    runMigrations()
    const rows = getDb()
      .insert(imapAccounts)
      .values({ label: 'test' })
      .returning({ id: imapAccounts.id })
      .all()
    accountId = rows[0]?.id ?? 0
    await import('@/services/imap')
  })

  beforeEach(async () => {
    const { clearUnparsedMessages } =
      await import('@/services/processed-messages')
    await clearUnparsedMessages()
    bodyStructure = zipStructure
    downloadMany.mockReset()
    downloadMany.mockResolvedValue({ '2': { content: Buffer.from('hello') } })
    messageMove.mockClear()
    messageFlagsAdd.mockClear()
  })

  it.each([
    ['an attachment', zipStructure],
    ['a failure report', failureReportStructure],
  ])(
    'downloads %s once and leaves the mail alone',
    async (_name, structure) => {
      bodyStructure = structure

      expect(await poll()).toEqual(['downloading', 'error'])
      expect(await poll()).toEqual([])

      expect(downloadMany).toHaveBeenCalledTimes(1)
      expect(messageMove).not.toHaveBeenCalled()
      expect(messageFlagsAdd).not.toHaveBeenCalled()
    },
  )

  it.each([
    ['an attachment', zipStructure],
    ['a failure report', failureReportStructure],
  ])(
    'retries %s the server returned empty-handed',
    async (_name, structure) => {
      bodyStructure = structure
      downloadMany.mockResolvedValue({ '2': { content: null } })

      expect(await poll()).toEqual(['downloading', 'error'])
      expect(await poll()).toEqual(['downloading', 'error'])
      expect(downloadMany).toHaveBeenCalledTimes(2)
    },
  )

  it('tries again with another app version', async () => {
    await poll()
    const { getDb, unparsedMessages } = await import('@/lib/db')
    getDb().update(unparsedMessages).set({ appVersion: '0.0.1' }).run()

    await poll()
    await poll()

    expect(downloadMany).toHaveBeenCalledTimes(2)
  })
})
