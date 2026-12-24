import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mockResolveTxt } from './mockResolveTxt'

vi.mock('node:dns/promises', () => ({
  default: { resolveTxt: mockResolveTxt },
}))

const { resolveBimi } = await import('../src/services/diagnostics/resolveBimi')
const { resolveMtaSts } =
  await import('../src/services/diagnostics/resolveMtaSts')
const { resolveTlsRpt } =
  await import('../src/services/diagnostics/resolveTlsRpt')

beforeEach(() => {
  mockResolveTxt.mockReset()
})

describe('protocol names answered by a wildcard TXT record', () => {
  it.each([
    ['BIMI', resolveBimi],
    ['MTA-STS', resolveMtaSts],
    ['TLS-RPT', resolveTlsRpt],
  ])('reads %s as not configured', async (_name, resolve) => {
    mockResolveTxt.mockResolvedValue([['v=spf1 -all']])
    expect(await resolve('wildcard.example.com')).toMatchObject({
      raw: null,
      valid: false,
    })
  })

  it('reads the record of the protocol next to the wildcard one', async () => {
    const record = 'v=TLSRPTv1; rua=mailto:tls@example.com'
    mockResolveTxt.mockResolvedValue([['v=spf1 -all'], [record]])
    expect(await resolveTlsRpt('both.example.com')).toMatchObject({
      raw: record,
      valid: true,
    })
  })
})
