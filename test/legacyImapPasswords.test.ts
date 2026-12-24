import { getDb, imapAccounts, runMigrations } from '@/lib/db'
import { decryptSecret, encryptSecret, isEncrypted } from '@/services/crypto'
import { encryptLegacySecrets } from '@/services/settings'
import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest'
import { readDatabaseFiles } from './setup/readDatabaseFiles'
import { setupTestDb } from './setup/setupTestDb'

const KEY = 'test-secret-key-value-0123456789-abcd'
const LEGACY = 'legacy-mailbox-password'
const LATER = 'later-mailbox-password'

describe('upgrading mailbox passwords stored in clear', () => {
  let dbPath = ''

  const stored = () => getDb().select().from(imapAccounts).get()?.password ?? ''

  beforeAll(() => {
    dbPath = setupTestDb()
    runMigrations()
  })

  beforeEach(() => {
    vi.stubEnv('SECRET_KEY', KEY)
    getDb().delete(imapAccounts).run()
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('also cleans a file whose passwords an earlier release encrypted', () => {
    getDb().insert(imapAccounts).values({ password: LEGACY }).run()
    getDb()
      .update(imapAccounts)
      .set({ password: encryptSecret(LEGACY, KEY) })
      .run()
    expect(readDatabaseFiles(dbPath)).toContain(LEGACY)

    encryptLegacySecrets()
    expect(readDatabaseFiles(dbPath).includes(LEGACY)).toBe(false)
    expect(decryptSecret(stored(), KEY)).toBe(LEGACY)
  })

  it('encrypts them and leaves no old value in the database file', () => {
    getDb().insert(imapAccounts).values({ password: LATER }).run()

    encryptLegacySecrets()
    expect(isEncrypted(stored())).toBe(true)
    expect(decryptSecret(stored(), KEY)).toBe(LATER)
    expect(readDatabaseFiles(dbPath).includes(LATER)).toBe(false)
  })
})
