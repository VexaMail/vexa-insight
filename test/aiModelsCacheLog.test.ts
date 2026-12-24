import { fetchProviderModels } from '@/services/ai'
import { afterEach, describe, expect, it, vi } from 'vitest'

describe('model list cache log', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('names the provider and no part of the key', async () => {
    const fetchMock = vi.fn(async () =>
      Promise.resolve(Response.json({ data: [] })),
    )
    vi.stubGlobal('fetch', fetchMock)
    const info = vi.spyOn(console, 'info').mockImplementation(() => undefined)

    await fetchProviderModels('openai', 'test-key-abcdefgh')
    await fetchProviderModels('openai', 'test-key-abcdefgh')

    expect(fetchMock).toHaveBeenCalledTimes(1)
    const lines = info.mock.calls.flat().join('\n')
    expect(lines).toContain('cache hit for openai')
    expect(lines).not.toContain('efgh')
  })
})
