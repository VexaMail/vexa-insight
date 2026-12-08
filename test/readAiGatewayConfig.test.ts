import { readAiGatewayConfig } from '@/services/ai'
import { afterEach, describe, expect, it, vi } from 'vitest'

describe('readAiGatewayConfig', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('reads both values and trims the trailing slash', () => {
    vi.stubEnv('AI_GATEWAY_URL', 'https://gateway.example.test/')
    vi.stubEnv('AI_GATEWAY_KEY', 'test-key')
    expect(readAiGatewayConfig()).toEqual({
      baseUrl: 'https://gateway.example.test',
      apiKey: 'test-key',
    })
  })

  it.each([
    { url: '', key: 'test-key' },
    { url: 'https://gateway.example.test', key: '' },
  ])('throws when a value is missing', ({ url, key }) => {
    vi.stubEnv('AI_GATEWAY_URL', url)
    vi.stubEnv('AI_GATEWAY_KEY', key)
    expect(() => readAiGatewayConfig()).toThrow(/AI_GATEWAY_URL/)
  })
})
