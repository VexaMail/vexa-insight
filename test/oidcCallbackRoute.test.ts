import { beforeEach, describe, expect, it, vi } from 'vitest'
import { GET } from '../app/api/auth/oidc/callback/route'

const { completeOidcLogin } = vi.hoisted(() => ({
  completeOidcLogin: vi.fn(),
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
vi.mock('@/services/audit', () => ({ recordAuditEvent: vi.fn() }))
vi.mock('@/services/auth', () => ({
  completeOidcLogin,
  takeOidcCallbackCookies: vi
    .fn()
    .mockResolvedValue({ expectedState: 'state', verifier: 'verifier' }),
}))

beforeEach(() => {
  vi.clearAllMocks()
})

describe('OIDC callback route', () => {
  it('returns to the public site, not to the bind address, after a login', async () => {
    const response = await GET(
      new Request(
        'http://0.0.0.0:3000/api/auth/oidc/callback?code=code&state=state',
      ),
    )
    expect(completeOidcLogin).toHaveBeenCalledOnce()
    expect(response.headers.get('location')).toBe('https://dmarc.example.com/')
  })
})
