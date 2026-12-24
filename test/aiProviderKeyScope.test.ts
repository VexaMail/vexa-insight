import { getDb, runMigrations } from '@/lib/db'
import {
  getAiSettings,
  providerModelCacheStore,
  updateAiSettings,
} from '@/services/ai'
import type { NextRequest } from 'next/server'
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest'
import { setupTestDb } from './setup/setupTestDb'

vi.mock('@/services/api', () => ({ requireAdminAuth: () => null }))
vi.mock('@/services/auth', () => ({
  recordSessionAuditEvent: async () => Promise.resolve(),
}))
const SECRET = 'test-secret-key-value-0123456789-abcd'
vi.mock('@/services/config', () => ({
  getConfig: () => ({ secretKey: 'test-secret-key-value-0123456789-abcd' }),
}))

const models = await import('../app/api/v1/admin/ai-models/route')
const settings = await import('../app/api/v1/admin/ai-settings/route')

const request = (body: unknown) =>
  new Request('https://vexa.example.com/api/v1/admin', {
    method: 'POST',
    body: JSON.stringify(body),
  }) as unknown as NextRequest

const fetchMock = vi.fn()

describe('the saved AI key belongs to the provider it was saved for', () => {
  beforeAll(() => {
    vi.stubEnv('SECRET_KEY', SECRET)
    vi.stubEnv('AI_GATEWAY_URL', '')
    vi.stubEnv('AI_GATEWAY_KEY', '')
    vi.stubGlobal('fetch', fetchMock)
    setupTestDb()
    runMigrations()
    getDb()
  })

  afterAll(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
  })

  beforeEach(() => {
    fetchMock.mockReset()
    fetchMock.mockImplementation(async () =>
      Promise.resolve(Response.json({ data: [], models: [] })),
    )
    providerModelCacheStore.clear()
    updateAiSettings('openai', 'saved-key', SECRET, 'model-a')
  })

  it('lists models with the saved key for its own provider only', async () => {
    const other = await models.POST(request({ providerId: 'openrouter' }))
    expect(other.status).toBe(400)
    expect(fetchMock).not.toHaveBeenCalled()

    const own = await models.POST(request({ providerId: 'openai' }))
    expect(own.status).toBe(200)
    expect(JSON.stringify(fetchMock.mock.calls)).toContain('saved-key')
  })

  it('refuses another provider without a key and keeps the settings', async () => {
    const before = getAiSettings()
    const res = await settings.PUT(
      request({ providerId: 'openrouter', model: 'model-b' }),
    )
    expect(res.status).toBe(400)
    expect(getAiSettings()).toEqual(before)
  })

  it('accepts another provider together with its key', async () => {
    const res = await settings.PUT(
      request({ providerId: 'openrouter', apiKey: 'new-key', model: 'b' }),
    )
    expect(res.status).toBe(200)
    expect(getAiSettings()).toMatchObject({
      providerId: 'openrouter',
      model: 'b',
    })
  })

  it('keeps the saved key when only the model changes', async () => {
    const before = getAiSettings()
    const res = await settings.PUT(
      request({ providerId: 'openai', model: 'model-b' }),
    )
    expect(res.status).toBe(200)
    expect(getAiSettings()).toMatchObject({
      apiKeyEncrypted: before?.apiKeyEncrypted,
      model: 'model-b',
    })
  })
})
