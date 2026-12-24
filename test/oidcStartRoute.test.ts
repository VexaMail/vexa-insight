import { beforeEach, describe, expect, it, vi } from 'vitest'
import { GET } from '../app/api/auth/oidc/start/route'

const { discoverIssuer } = vi.hoisted(() => ({
  discoverIssuer: vi.fn(),
}))

vi.mock('@/lib/env', () => ({
  env: {
    NODE_ENV: 'production',
    VEXA_AUTH_PROVIDER: 'oidc',
    OIDC_ISSUER_URL: 'https://idp.example.com',
    OIDC_CLIENT_ID: 'client',
    OIDC_CLIENT_SECRET: 'placeholder',
    OIDC_REDIRECT_URI: 'https://dmarc.example.com/api/auth/oidc/callback',
  },
}))
vi.mock('@/services/auth', () => ({
  discoverIssuer,
}))

beforeEach(() => {
  vi.clearAllMocks()
})

describe('OIDC start route', () => {
  it('answers 502 when the identity provider cannot be reached', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    discoverIssuer.mockRejectedValue(new Error('fetch failed'))

    const response = await GET()

    expect(response.status).toBe(502)
    expect(await response.json()).toMatchObject({
      error: { code: 'BAD_GATEWAY' },
    })
    expect(log).toHaveBeenCalledOnce()
  })
})
