import * as db from '@/lib/db'
import { getPollStatusFromDb, runIngestJob } from '@/services/job'
import type { IngestState } from '@/types/IngestState'
import { computeNextStoreState } from '@/utils/ingest'
import type { NextRequest } from 'next/server'
import { beforeAll, beforeEach, expect, it, vi } from 'vitest'
import { POST as stop } from '../app/api/v1/admin/abort-poll/route'
import { POST as trigger } from '../app/api/v1/admin/trigger-poll/route'
import { FakeImapServer } from './setup/FakeImapServer'
import { setupTestDb } from './setup/setupTestDb'
import { testMailbox } from './setup/testMailbox'
import { zippedReport } from './setup/zippedReport'

const server = new FakeImapServer()
vi.mock('../src/services/imap/createClient', () => ({
  createClient: () => server.createClient(),
}))
vi.mock('@/services/config', () => ({
  getConfig: () => ({ ingestionDaysBack: 30, imapAccounts: [testMailbox()] }),
}))
vi.mock('@/services/api', () => ({
  requireAdminAuth: () => null,
  getCallerRateLimitKey: async () => Promise.resolve('test'),
}))

const request = () =>
  new Request('https://insight.example.com', {
    method: 'POST',
  }) as unknown as NextRequest

beforeAll(() => {
  setupTestDb()
  db.runMigrations()
  db.getDb().insert(db.imapAccounts).values({ id: 1, label: 'test' }).run()
})

beforeEach(() => {
  server.reset({
    INBOX: {
      mails: [1, 2, 3].map((uid) => ({
        uid,
        messageId: `<${String(uid)}@example.com>`,
        parts: { '1': zippedReport(`report-${String(uid)}`) },
      })),
    },
  })
})

it('stops the running ingest before another one can start', async () => {
  const gate = Promise.withResolvers<undefined>()
  const downloading = Promise.withResolvers<undefined>()
  server.onDownload = async () => {
    downloading.resolve(undefined)
    await gate.promise
  }
  const first = runIngestJob()
  await downloading.promise

  await stop(request())

  expect((await getPollStatusFromDb()).isRunning).toBe(true)
  expect((await trigger(request())).status).toBe(409)
  expect(await runIngestJob()).toBeNull()

  gate.resolve(undefined)
  await first
  expect(server.connections).toBe(1)
  expect(server.downloads).toEqual(['INBOX/1'])

  expect((await getPollStatusFromDb()).isRunning).toBe(false)
  expect(await runIngestJob()).toMatchObject({ errorCount: 0 })
  expect(db.getDb().select().from(db.rawReports).all()).toHaveLength(3)
})

it('shows a stop as pending until the ingest has ended', () => {
  const state = { abortStatus: 'loading' } as IngestState
  const abortStatusWhen = (isRunning: boolean) =>
    computeNextStoreState(state, { isRunning }).abortStatus
  expect(abortStatusWhen(true)).toBe('loading')
  expect(abortStatusWhen(false)).toBe('idle')
})
