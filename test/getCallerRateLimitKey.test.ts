import type { NextRequest } from 'next/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const caller = vi.hoisted(() => ({
  actor: null as { id: string; name: string } | null,
  keyIsValid: false,
}))
vi.mock('@/services/auth', () => ({
  getSessionActor: async () => Promise.resolve(caller.actor),
}))
vi.mock('@/services/credentials', () => ({
  hasValidApiKey: async () => Promise.resolve(caller.keyIsValid),
}))

const { getCallerRateLimitKey } =
  await import('../src/services/api/getCallerRateLimitKey')

const keyWithHeader = async (apiKey: string): Promise<string> =>
  getCallerRateLimitKey(
    new Request('https://vexa.example.com/', {
      headers: { 'x-api-key': apiKey, 'x-forwarded-for': '192.0.2.50' },
    }) as unknown as NextRequest,
  )

describe('getCallerRateLimitKey', () => {
  beforeEach(() => {
    caller.actor = null
    caller.keyIsValid = false
  })

  it('counts a signed-in user by id whatever key header they send', async () => {
    caller.actor = { id: 'u1', name: 'user' }
    expect(await keyWithHeader('one')).toBe('user:u1')
    expect(await keyWithHeader('two')).toBe('user:u1')
  })

  it('counts an unproven key by client address', async () => {
    expect(await keyWithHeader('one')).toBe('ip:192.0.2.50')
    expect(await keyWithHeader('two')).toBe('ip:192.0.2.50')
  })

  it('gives the validated API key its own bucket', async () => {
    caller.keyIsValid = true
    expect(await keyWithHeader('valid')).toBe('api-key')
  })
})
