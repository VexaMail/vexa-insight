import { PLACEHOLDER_SECRET } from '@/constants/auth'
import { appSettings, domains, getDb, runMigrations } from '@/lib/db'
import { getOrCreateDomainId } from '@/services/reports'
import { encryptLegacySecrets } from '@/services/settings'
import { getSettingsRow, purgeStoredSecretKey } from '@/services/settings-store'
import Database from 'better-sqlite3'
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

describe('rewriting the database file after a secret was replaced', () => {
  let dbPath = ''

  beforeAll(() => {
    dbPath = setupTestDb()
    runMigrations()
    getDb().$client.pragma('busy_timeout = 0')
  })

  beforeEach(() => {
    vi.stubEnv('SECRET_KEY', KEY)
    vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    getDb().update(appSettings).set({ secretKey: KEY }).run()
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    vi.restoreAllMocks()
  })

  it('is done at the next start when it failed the first time', async () => {
    await getOrCreateDomainId(getDb(), 'example.com')
    getDb().$client.pragma('wal_checkpoint(TRUNCATE)')
    // An open read keeps the write-ahead log from being truncated.
    const reader = new Database(dbPath, { readonly: true })
    reader.exec('BEGIN')
    reader.prepare('SELECT count(*) FROM app_settings').get()
    purgeStoredSecretKey()
    expect(getSettingsRow()?.secretKey).toBe(PLACEHOLDER_SECRET)
    expect(readDatabaseFiles(dbPath)).toContain(KEY)
    reader.close()

    encryptLegacySecrets()
    expect(readDatabaseFiles(dbPath).includes(KEY)).toBe(false)
    expect(getDb().select().from(domains).all()).toMatchObject([
      { name: 'example.com' },
    ])
    expect(getDb().$client.pragma('integrity_check', { simple: true })).toBe(
      'ok',
    )
  })

  it('waits for the next start inside a transaction', () => {
    getDb().transaction(() => {
      purgeStoredSecretKey()
    })
    expect(getSettingsRow()?.secretKey).toBe(PLACEHOLDER_SECRET)

    encryptLegacySecrets()
    expect(readDatabaseFiles(dbPath).includes(KEY)).toBe(false)
  })

  it('happens once, not at every start', () => {
    purgeStoredSecretKey()
    const prepare = vi.spyOn(getDb().$client, 'prepare')
    encryptLegacySecrets()
    expect(prepare.mock.calls.map(([sql]) => sql)).not.toContain('VACUUM')
  })
})
