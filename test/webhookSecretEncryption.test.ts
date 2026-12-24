import { getDb, runMigrations, webhookEndpoints } from '@/lib/db'
import { decryptSecret, isEncrypted } from '@/services/crypto'
import {
  createWebhookEndpoint,
  dispatchWebhookEvent,
  encryptLegacyWebhookSecrets,
  listWebhookEndpoints,
  updateWebhookEndpoint,
} from '@/services/notifications'
import crypto from 'node:crypto'
import fs from 'node:fs'
import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest'
import { setupTestDb } from './setup/setupTestDb'

type Delivery = { url: string; body: string; signature: string | null }

const deliver = vi.hoisted(() =>
  vi.fn<(request: Delivery) => Promise<unknown>>(),
)
vi.mock('@/services/notifications/deliverWebhookWithRetry', () => ({
  deliverWebhookWithRetry: deliver,
}))

const KEY = 'test-secret-key-value-0123456789-abcd'
const SIGNING_SECRET = 'signing-secret-0123456789'
// Starts like a ciphertext blob, but an earlier release stored it in clear.
const LOOKALIKE_SECRET = 'v1:lookalike|signing|secret'

describe('webhook signing secrets at rest', () => {
  let dbPath = ''

  const create = (secret: string | null) =>
    createWebhookEndpoint({
      name: 'Alerts',
      url: 'https://hooks.example.com/1',
      enabled: true,
      events: ['test.ping'],
      secret,
    })
  const storePlaintext = (secret: string) => {
    create(null)
    getDb().update(webhookEndpoints).set({ secret }).run()
  }
  const stored = () => listWebhookEndpoints()[0]?.secret ?? null
  const filesOnDisk = () =>
    [dbPath, `${dbPath}-wal`]
      .filter((file) => fs.existsSync(file))
      .map((file) => fs.readFileSync(file, 'latin1'))
      .join('')

  beforeAll(() => {
    dbPath = setupTestDb()
    runMigrations()
  })

  beforeEach(() => {
    vi.stubEnv('SECRET_KEY', KEY)
    getDb().delete(webhookEndpoints).run()
    deliver.mockReset()
    deliver.mockResolvedValue({ status: 200, error: null, attempts: 1 })
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('encrypts on create and on update, and clears with null', () => {
    const { id } = create(SIGNING_SECRET)
    expect(isEncrypted(stored() ?? '')).toBe(true)
    expect(decryptSecret(stored() ?? '', KEY)).toBe(SIGNING_SECRET)

    updateWebhookEndpoint(id, { secret: LOOKALIKE_SECRET })
    const replaced = stored()
    expect(decryptSecret(replaced ?? '', KEY)).toBe(LOOKALIKE_SECRET)

    updateWebhookEndpoint(id, { name: 'Renamed' })
    expect(stored()).toBe(replaced)

    updateWebhookEndpoint(id, { secret: null })
    expect(stored()).toBeNull()
  })

  it('refuses to store a secret in clear when there is no key', () => {
    vi.stubEnv('SECRET_KEY', '')
    expect(() => create(SIGNING_SECRET)).toThrow(/SECRET_KEY is not set/)
    expect(listWebhookEndpoints()).toEqual([])
    expect(create(null).secret).toBeNull()
  })

  it.each([
    ['an encrypted', SIGNING_SECRET, create],
    ['a legacy', SIGNING_SECRET, storePlaintext],
    ['a legacy lookalike', LOOKALIKE_SECRET, storePlaintext],
  ])('signs with %s secret', async (_case, secret, store) => {
    store(secret)
    await dispatchWebhookEvent('test.ping', {}, [])
    const request = deliver.mock.calls[0]?.[0]
    const expected = crypto
      .createHmac('sha256', secret)
      .update(request?.body ?? '')
      .digest('hex')
    expect(request?.signature).toBe(`sha256=${expected}`)
  })

  it.each([
    ['is missing', ''],
    ['is another one', 'other-secret-key-value-9876543210-wxyz'],
  ])('sends nothing when the key %s', async (_case, key) => {
    create(SIGNING_SECRET)
    vi.stubEnv('SECRET_KEY', key)
    expect(await dispatchWebhookEvent('test.ping', {}, [])).toBe(1)
    expect(deliver).not.toHaveBeenCalled()
    expect(listWebhookEndpoints()[0]).toMatchObject({
      lastStatus: 'error',
      lastError: 'SIGNING_SECRET_UNREADABLE',
      lastAttempts: 0,
    })
  })

  it.each([SIGNING_SECRET, LOOKALIKE_SECRET])(
    'upgrades the legacy secret %s once and leaves no copy on disk',
    (secret) => {
      storePlaintext(secret)
      expect(filesOnDisk()).toContain(secret)

      expect(encryptLegacyWebhookSecrets()).toBe(1)
      expect(decryptSecret(stored() ?? '', KEY)).toBe(secret)
      expect(filesOnDisk()).not.toContain(secret)
      expect(encryptLegacyWebhookSecrets()).toBe(0)
    },
  )

  it('leaves legacy secrets alone without a key', () => {
    storePlaintext(SIGNING_SECRET)
    vi.stubEnv('SECRET_KEY', '')
    expect(encryptLegacyWebhookSecrets()).toBe(0)
    expect(stored()).toBe(SIGNING_SECRET)
  })
})
