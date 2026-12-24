import { afterEach, expect, it, vi } from 'vitest'
import { exchangeCodeForTokens } from '../src/services/auth/oidc/exchangeCodeForTokens'

vi.mock('@/lib/env', () => ({
  env: {
    OIDC_CLIENT_ID: 'client:one',
    OIDC_CLIENT_SECRET: 'a+b%20c~d',
    OIDC_REDIRECT_URI: 'https://dmarc.example.com/api/auth/oidc/callback',
  },
}))

afterEach(() => vi.unstubAllGlobals())

it('form-encodes the client id and secret before joining them', async () => {
  const fetchMock = vi
    .fn<typeof fetch>()
    .mockResolvedValue(Response.json({ access_token: 'token' }))
  vi.stubGlobal('fetch', fetchMock)

  await exchangeCodeForTokens({
    discovery: {
      issuer: 'https://idp.example.com',
      authorization_endpoint: 'https://idp.example.com/authorize',
      token_endpoint: 'https://idp.example.com/token',
      userinfo_endpoint: 'https://idp.example.com/userinfo',
    },
    code: 'code',
    codeVerifier: 'verifier',
  })

  const headers = new Headers(fetchMock.mock.calls[0]?.[1]?.headers)
  const encoded = headers.get('authorization')?.replace('Basic ', '') ?? ''
  expect(Buffer.from(encoded, 'base64').toString()).toBe(
    'client%3Aone:a%2Bb%2520c~d',
  )
})
