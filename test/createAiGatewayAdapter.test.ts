import { createAiGatewayAdapter, isAiGatewayConfigured } from '@/services/ai'
import { afterEach, describe, expect, it, vi } from 'vitest'

describe('AI gateway adapter', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
  })

  it('is configured only when both variables are set', () => {
    vi.stubEnv('AI_GATEWAY_URL', 'https://gateway.example.test')
    vi.stubEnv('AI_GATEWAY_KEY', '')
    expect(isAiGatewayConfigured()).toBe(false)
    vi.stubEnv('AI_GATEWAY_KEY', 'test-key')
    expect(isAiGatewayConfigured()).toBe(true)
  })

  it('posts to the gateway with its key and the default alias', async () => {
    vi.stubEnv('AI_GATEWAY_URL', 'https://gateway.example.test/')
    vi.stubEnv('AI_GATEWAY_KEY', 'test-key')
    vi.stubEnv('AI_GATEWAY_MODEL', '')
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () =>
        Promise.resolve({
          content: [{ type: 'text', text: 'ok' }],
          model: 'claude-best',
        }),
    })
    vi.stubGlobal('fetch', fetchMock)

    await createAiGatewayAdapter().complete('system', 'user', {
      timeoutMs: 5_000,
      maxTokens: 256,
      temperature: 0.2,
    })

    const [url, init] = fetchMock.mock.calls[0] as [
      string,
      { headers: Record<string, string>; body: string },
    ]
    expect(url).toBe('https://gateway.example.test/v1/messages')
    expect(init.headers['x-api-key']).toBe('test-key')
    expect((JSON.parse(init.body) as { model: string }).model).toBe(
      'claude-best',
    )
  })
})
