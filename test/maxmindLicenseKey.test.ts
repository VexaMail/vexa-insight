import { appSettings, getDb, runMigrations } from '@/lib/db'
import { decryptSecret, deriveApiToken, isEncrypted } from '@/services/crypto'
import { setGeoIpMaxmindLicenseKey, updateGeoIpDb } from '@/services/geoip'
import {
  encryptLegacySecrets,
  reencryptStoredSecrets,
} from '@/services/settings'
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
import { POST } from '../app/api/v1/admin/geoip/settings/route'
import { readDatabaseFiles } from './setup/readDatabaseFiles'
import { setupTestDb } from './setup/setupTestDb'

// Stops the download right where the updater would start, with its arguments.
const fork = vi.hoisted(() => vi.fn<(file: string, args: string[]) => never>())
vi.mock('node:child_process', async (original) => ({
  ...(await original<object>()),
  fork,
}))

const KEY = 'test-secret-key-value-0123456789-abcd'
const OTHER_KEY = 'other-secret-key-value-9876543210-wxyz'
const LICENSE = 'maxmind-license-0123456789'

describe('the MaxMind license key at rest', () => {
  let dbPath = ''

  const stored = () =>
    getDb().select().from(appSettings).get()?.geoipMaxmindLicenseKey ?? ''
  const store = (value: string | null) =>
    getDb().update(appSettings).set({ geoipMaxmindLicenseKey: value }).run()
  const keyForDownload = async () => {
    fork.mockImplementation((_file, args) => {
      throw new Error(args[0])
    })
    try {
      await updateGeoIpDb()
      return ''
    } catch (err) {
      return err instanceof Error ? err.message : ''
    }
  }

  beforeAll(() => {
    dbPath = setupTestDb()
    runMigrations()
  })

  beforeEach(() => {
    vi.stubEnv('SECRET_KEY', KEY)
    store(null)
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('is encrypted when saved and used in clear for the download', async () => {
    await setGeoIpMaxmindLicenseKey(LICENSE)
    expect(isEncrypted(stored())).toBe(true)
    expect(await keyForDownload()).toBe(`license_key=${LICENSE}`)
  })

  it('is upgraded at start and leaves no copy in the file', async () => {
    store(LICENSE)
    expect(await keyForDownload()).toBe(`license_key=${LICENSE}`)

    encryptLegacySecrets()
    expect(isEncrypted(stored())).toBe(true)
    expect(await keyForDownload()).toBe(`license_key=${LICENSE}`)
    expect(readDatabaseFiles(dbPath).includes(LICENSE)).toBe(false)
  })

  it('moves to a new instance key', async () => {
    await setGeoIpMaxmindLicenseKey(LICENSE)
    expect(reencryptStoredSecrets(KEY, OTHER_KEY)).toBe(1)
    expect(decryptSecret(stored(), OTHER_KEY)).toBe(LICENSE)
    // The environment still has the previous key.
    expect(await keyForDownload()).toMatch(/Save the license key again/)
  })

  it('is refused, not stored in clear, without an instance key', async () => {
    const headers = { 'x-api-key': deriveApiToken(KEY) }
    const request = new Request('https://vexa.example.com/api/v1/x', {
      method: 'POST',
      headers,
      body: JSON.stringify({ licenseKey: LICENSE }),
    }) as unknown as NextRequest
    const { getConfig } = await import('@/services/config')
    getConfig()
    vi.stubEnv('SECRET_KEY', '')
    expect((await POST(request)).status).toBe(409)
    expect(stored()).toBe('')
    await expect(setGeoIpMaxmindLicenseKey(LICENSE)).rejects.toThrow()
  })
})
