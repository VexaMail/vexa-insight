import { beforeEach, describe, expect, it, vi } from 'vitest'

const { performDnsLookup } = vi.hoisted(() => ({ performDnsLookup: vi.fn() }))

vi.mock('@/services/ip-hostname/performDnsLookup', () => ({ performDnsLookup }))

const { executeDns } = await import('../src/services/ip-hostname/executeDns')

describe('executeDns', () => {
  beforeEach(() => {
    performDnsLookup.mockReset()
  })

  it.each(['ENOTFOUND', 'ENODATA'])(
    'reads %s as an address without a PTR',
    async (code) => {
      performDnsLookup.mockRejectedValueOnce(
        Object.assign(new Error(code), { code }),
      )
      expect(await executeDns('192.0.2.10', 1000)).toMatchObject({
        status: 'not_found',
        error: code,
      })
    },
  )

  it('names the same host however the resolver orders the answer', async () => {
    performDnsLookup.mockResolvedValueOnce(['b.example.com', 'a.example.com'])
    expect((await executeDns('192.0.2.10', 1000)).hostname).toBe(
      'a.example.com',
    )
  })
})
