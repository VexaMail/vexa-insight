import { invalidateConfigCache } from '@/lib/config'
import { getDb, imapAccounts, runMigrations } from '@/lib/db'
import { decryptSecret, deriveApiToken, encryptSecret } from '@/services/crypto'
import { updateSettings } from '@/services/settings'
import type { ImapAccountUpdate } from '@/types/settings'
import type { NextRequest } from 'next/server'
import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest'
import { PUT } from '../app/api/v1/admin/settings/route'
import { setupTestDb } from './setup/setupTestDb'

const KEY = 'test-secret-key-value-0123456789-abcd'
const MAILBOX: ImapAccountUpdate = {
  id: 1,
  label: 'reports',
  server: 'imap.example.com',
  port: 993,
  username: 'reports@example.com',
}

describe('the saved password of a mailbox', () => {
  const stored = () => {
    const row = getDb().select().from(imapAccounts).get()
    return {
      server: row?.server,
      username: row?.username,
      password: decryptSecret(row?.password ?? '', KEY),
    }
  }

  beforeAll(() => {
    setupTestDb()
    runMigrations()
  })

  beforeEach(() => {
    vi.stubEnv('SECRET_KEY', KEY)
    invalidateConfigCache()
    getDb().delete(imapAccounts).run()
    getDb()
      .insert(imapAccounts)
      .values({ ...MAILBOX, id: 1, password: encryptSecret('saved', KEY) })
      .run()
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it.each([
    ['server', { server: 'imap.example.net' }],
    ['username', { username: 'other@example.com' }],
  ])('has to be entered again for another %s', async (_field, change) => {
    const request = new Request('https://vexa.example.com/api/v1/x', {
      method: 'PUT',
      headers: { 'x-api-key': deriveApiToken(KEY) },
      body: JSON.stringify({ imapAccounts: [{ ...MAILBOX, ...change }] }),
    }) as unknown as NextRequest
    const res = await PUT(request)

    expect(res.status).toBe(400)
    expect(await res.json()).toMatchObject({
      error: { code: 'IMAP_PASSWORD_REQUIRED' },
    })
    expect(stored()).toEqual({
      server: MAILBOX.server,
      username: MAILBOX.username,
      password: 'saved',
    })
  })

  it('moves with a password entered for the new server', () => {
    const server = 'imap.example.net'
    updateSettings({ imapAccounts: [{ ...MAILBOX, server, password: 'new' }] })
    expect(stored()).toMatchObject({ server, password: 'new' })
  })

  it('stays when only other fields or the letter case change', () => {
    updateSettings({
      imapAccounts: [
        { ...MAILBOX, server: 'IMAP.example.com', label: 'renamed' },
      ],
    })
    expect(stored().password).toBe('saved')
  })
})
