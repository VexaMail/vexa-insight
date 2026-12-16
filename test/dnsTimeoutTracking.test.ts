import { afterEach, describe, expect, it, vi } from 'vitest'
import { mockResolveTxt } from './mockResolveTxt'
import { resetSpfDiagnosticsCache } from './setup/resetSpfDiagnosticsCache'

const mockLookup = vi.hoisted(() => vi.fn())

vi.mock('node:dns/promises', () => ({
  default: { resolveTxt: mockResolveTxt, lookup: mockLookup },
}))

const { isDnsTimeoutError } =
  await import('../src/services/diagnostics/isDnsTimeoutError')
const { resolveBimi } = await import('../src/services/diagnostics/resolveBimi')
const { resolveMtaSts } =
  await import('../src/services/diagnostics/resolveMtaSts')
const { resolveTxtSafe } =
  await import('../src/services/diagnostics/resolveTxtSafe')
const { trackDnsTimeouts } =
  await import('../src/services/diagnostics/trackDnsTimeouts')
const { withTimeout } = await import('../src/services/diagnostics/withTimeout')

const DOMAIN = 'example.com'

function dnsError(code: string): Error {
  return Object.assign(new Error(`queryTxt ${code} example.com`), { code })
}

afterEach(() => {
  vi.resetAllMocks()
  resetSpfDiagnosticsCache()
})

describe('DNS timeout tracking', () => {
  it('reports a resolver timeout separately from a missing record', async () => {
    mockResolveTxt.mockRejectedValueOnce(dnsError('ETIMEOUT'))
    expect(await trackDnsTimeouts(async () => resolveTxtSafe(DOMAIN))).toEqual({
      value: [],
      timedOut: true,
    })

    mockResolveTxt.mockRejectedValueOnce(dnsError('ENODATA'))
    expect(await trackDnsTimeouts(async () => resolveTxtSafe(DOMAIN))).toEqual({
      value: [],
      timedOut: false,
    })
  })

  it('treats the withTimeout race as a timeout', async () => {
    const err: unknown = await withTimeout(
      new Promise<never>(() => undefined),
      1,
    ).catch((caught: unknown) => caught)
    expect(isDnsTimeoutError(err)).toBe(true)
  })

  it('does not cache a timed-out lookup and still flags the outer run', async () => {
    mockResolveTxt.mockRejectedValueOnce(dnsError('ETIMEOUT'))
    const first = await trackDnsTimeouts(async () => resolveBimi(DOMAIN))
    expect(first.timedOut).toBe(true)
    expect(first.value.raw).toBeNull()

    mockResolveTxt.mockResolvedValueOnce([
      ['v=BIMI1; l=https://example.com/l.svg'],
    ])
    const second = await trackDnsTimeouts(async () => resolveBimi(DOMAIN))
    expect(second).toMatchObject({ timedOut: false, value: { valid: true } })
    expect(mockResolveTxt).toHaveBeenCalledTimes(2)
  })

  it.each([
    ['EAI_AGAIN', true],
    ['ENOTFOUND', false],
  ])(
    'reads an MTA-STS policy host lookup failing with %s as a timeout: %s',
    async (code, timedOut) => {
      mockResolveTxt.mockResolvedValue([['v=STSv1; id=1']])
      mockLookup.mockRejectedValue(
        Object.assign(new Error(`getaddrinfo ${code} mta-sts.example.com`), {
          code,
        }),
      )
      const run = await trackDnsTimeouts(async () => resolveMtaSts(DOMAIN))
      expect(run.timedOut).toBe(timedOut)
      expect(run.value.policyFileAccessible).toBe(false)
      // Only the permanent failure is remembered.
      await resolveMtaSts(DOMAIN)
      expect(mockLookup).toHaveBeenCalledTimes(timedOut ? 2 : 1)
    },
  )
})
