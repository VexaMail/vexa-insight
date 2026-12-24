import {
  auditLog,
  getDb,
  imapAccounts,
  runMigrations,
  unparsedMessages,
} from '@/lib/db'
import {
  insertUnparsedMessage,
  listUnreadableMail,
} from '@/services/processed-messages'
import type { NextRequest } from 'next/server'
import { beforeAll, describe, expect, it, vi } from 'vitest'
import { POST } from '../app/api/v1/admin/unreadable-mail/retry/route'
import { setupTestDb } from './setup/setupTestDb'
import { unreadableMail } from './setup/unreadableMail'

const getSession = vi.hoisted(() => vi.fn<() => Promise<unknown>>())
vi.mock('@/services/auth/getSession', () => ({ getSession }))

const retryAs = async (role: string) => {
  getSession.mockResolvedValue({
    user: { id: 'u1', username: 'user@example.com', role },
  })
  return POST(
    new Request('https://vexa.example.com/api/v1/admin/unreadable-mail/retry', {
      method: 'POST',
      headers: { origin: 'https://vexa.example.com' },
    }) as unknown as NextRequest,
  )
}

describe('POST /api/v1/admin/unreadable-mail/retry', () => {
  beforeAll(() => {
    setupTestDb()
    runMigrations()
    getDb().insert(imapAccounts).values({ id: 1, label: 'Reports' }).run()
    insertUnparsedMessage(
      unreadableMail(1, '<kept@example.com>', Buffer.from('hello')),
    )
  })

  it('refuses a user who may not change settings', async () => {
    getDb().update(unparsedMessages).set({ appVersion: '0.0.1' }).run()
    expect((await retryAs('user')).status).toBe(403)
    const [row] = getDb().select().from(unparsedMessages).all()
    expect(row?.appVersion).toBe('0.0.1')
  })

  it('tries the kept mail again and audits it', async () => {
    const response = await retryAs('admin')
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({
      data: { read: 0, unreadable: 1, ingested: 0, skipped: 0, errors: [] },
    })
    expect(listUnreadableMail()).toHaveLength(1)
    const audited = getDb().select().from(auditLog).all()
    expect(audited).toMatchObject([{ action: 'unreadable_mail.retried' }])
  })
})
