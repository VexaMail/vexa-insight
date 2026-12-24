import { afterEach, describe, expect, it, vi } from 'vitest'
import { mockResolveTxt } from './mockResolveTxt'
import { resetSpfDiagnosticsCache } from './setup/resetSpfDiagnosticsCache'

const mockLookup = vi.hoisted(() => vi.fn())

vi.mock('node:dns/promises', () => ({
  default: { resolveTxt: mockResolveTxt, lookup: mockLookup },
}))

const { isDnsLookupFailure } =
  await import('../src/services/diagnostics/isDnsLookupFailure')
const { resolveBimi } = await import('../src/services/diagnostics/resolveBimi')
const { resolveMtaSts } =
  await import('../src/services/diagnostics/resolveMtaSts')
const { resolveTxtSafe } =
  await import('../src/services/diagnostics/resolveTxtSafe')
const { trackDnsLookupFailures } =
  await import('../src/services/diagnostics/trackDnsLookupFailures')
const { withTimeout } = await import('../src/services/diagnostics/withTimeout')

const DOMAIN = 'example.com'

function dnsError(code: string): Error {
  return Object.assign(new Error(`queryTxt ${code} example.com`), { code })
}

afterEach(() => {
  vi.resetAllMocks()
  resetSpfDiagnosticsCache()
})

describe('DNS lookup failure tracking', () => {
  it.each([
    ['ETIMEOUT', [DOMAIN]],
    ['ESERVFAIL', [DOMAIN]],
    ['EREFUSED', [DOMAIN]],
    ['ECONNREFUSED', [DOMAIN]],
    ['ENODATA', []],
    ['ENOTFOUND', []],
    // A report can carry a selector that makes a malformed name.
    ['EBADNAME', []],
  ])('reads %s as failed hosts %j', async (code, failedHosts) => {
    mockResolveTxt.mockRejectedValueOnce(dnsError(code))
    expect(
      await trackDnsLookupFailures(async () => resolveTxtSafe(DOMAIN)),
    ).toEqual({ value: [], failedHosts })
  })

  it('treats the withTimeout race as a failed lookup', async () => {
    const err: unknown = await withTimeout(
      new Promise<never>(() => undefined),
      1,
    ).catch((caught: unknown) => caught)
    expect(isDnsLookupFailure(err)).toBe(true)
  })

  it('does not cache a failed lookup and still flags the outer run', async () => {
    mockResolveTxt.mockRejectedValueOnce(dnsError('ETIMEOUT'))
    const first = await trackDnsLookupFailures(async () => resolveBimi(DOMAIN))
    expect(first.failedHosts).toEqual([`default._bimi.${DOMAIN}`])
    expect(first.value.raw).toBeNull()

    mockResolveTxt.mockResolvedValueOnce([
      ['v=BIMI1; l=https://example.com/l.svg'],
    ])
    const second = await trackDnsLookupFailures(async () => resolveBimi(DOMAIN))
    expect(second).toMatchObject({ failedHosts: [], value: { valid: true } })
    expect(mockResolveTxt).toHaveBeenCalledTimes(2)
  })

  it.each([
    ['EAI_AGAIN', [`mta-sts.${DOMAIN}`]],
    ['ENOTFOUND', []],
  ])(
    'reads an MTA-STS policy host lookup failing with %s as failed hosts %j',
    async (code, failedHosts) => {
      mockResolveTxt.mockResolvedValue([['v=STSv1; id=1']])
      mockLookup.mockRejectedValue(
        Object.assign(new Error(`getaddrinfo ${code} mta-sts.example.com`), {
          code,
        }),
      )
      const run = await trackDnsLookupFailures(async () =>
        resolveMtaSts(DOMAIN),
      )
      expect(run.failedHosts).toEqual(failedHosts)
      expect(run.value.policyFileAccessible).toBe(false)
      // Only the permanent failure is remembered.
      await resolveMtaSts(DOMAIN)
      expect(mockLookup).toHaveBeenCalledTimes(failedHosts.length + 1)
    },
  )
})
