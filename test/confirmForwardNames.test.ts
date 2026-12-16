import { beforeEach, describe, expect, it, vi } from 'vitest'

const { resolveForwardAddresses } = vi.hoisted(() => ({
  resolveForwardAddresses: vi.fn(),
}))

vi.mock('@/services/ip-hostname/resolveForwardAddresses', () => ({
  resolveForwardAddresses,
}))

const { confirmForwardNames } =
  await import('../src/services/ip-hostname/confirmForwardNames')

const IP = '192.0.2.10'
const NAME_A = 'a.example.com'
const NAME_B = 'b.example.com'

describe('confirmForwardNames', () => {
  beforeEach(() => {
    resolveForwardAddresses.mockReset()
  })

  it('confirms the first PTR name that resolves back to the address', async () => {
    resolveForwardAddresses
      .mockResolvedValueOnce(['198.51.100.9'])
      .mockResolvedValueOnce([IP])
    const result = await confirmForwardNames(IP, [NAME_A, NAME_B], 1000)
    expect(result).toEqual({
      status: 'confirmed',
      confirmedName: NAME_B,
    })
  })

  it('reports a mismatch only when every name answered', async () => {
    resolveForwardAddresses.mockResolvedValue([])
    const result = await confirmForwardNames(IP, [NAME_A], 1000)
    expect(result).toEqual({ status: 'mismatch' })
  })

  it('treats an unanswered name as a failure, not a mismatch', async () => {
    resolveForwardAddresses
      .mockResolvedValueOnce(['198.51.100.9'])
      .mockRejectedValueOnce(new Error('queryA ETIMEOUT'))
    const result = await confirmForwardNames(IP, [NAME_A, NAME_B], 1000)
    expect(result.status).toBe('failed')
    expect(result).toMatchObject({
      error: expect.stringContaining('ETIMEOUT') as unknown,
    })
  })

  it('still confirms when another name failed', async () => {
    resolveForwardAddresses
      .mockRejectedValueOnce(new Error('queryA ESERVFAIL'))
      .mockResolvedValueOnce([IP])
    const result = await confirmForwardNames(IP, [NAME_A, NAME_B], 1000)
    expect(result).toEqual({
      status: 'confirmed',
      confirmedName: NAME_B,
    })
  })

  it('recognizes the address in another IPv6 spelling', async () => {
    resolveForwardAddresses.mockResolvedValueOnce(['2001:db8::1'])
    const result = await confirmForwardNames(
      '2001:0DB8:0:0:0:0:0:1',
      [NAME_A],
      1000,
    )
    expect(result.status).toBe('confirmed')
  })

  it('stops at the total time limit without calling it a mismatch', async () => {
    vi.useFakeTimers()
    resolveForwardAddresses.mockImplementation(async () => {
      await vi.advanceTimersByTimeAsync(600)
      return []
    })
    const names = [NAME_A, NAME_B, 'c.example.com']
    const result = await confirmForwardNames(IP, names, 1000)
    vi.useRealTimers()
    expect(result.status).toBe('failed')
    expect(resolveForwardAddresses).toHaveBeenCalledTimes(2)
    expect(resolveForwardAddresses).toHaveBeenLastCalledWith(NAME_B, IP, 400)
  })

  it('resolves at most ten PTR names and leaves the rest undecided', async () => {
    resolveForwardAddresses.mockResolvedValue([])
    const names = Array.from(
      { length: 50 },
      (_, i) => `h${String(i)}.example.com`,
    )
    const result = await confirmForwardNames(IP, names, 1000)
    expect(result).toEqual({
      status: 'failed',
      error: 'None of the first 10 of 50 PTR names matched',
    })
    expect(resolveForwardAddresses).toHaveBeenCalledTimes(10)
  })
})
