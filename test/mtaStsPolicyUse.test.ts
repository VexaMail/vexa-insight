import type { DnsDiagnostics, MtaStsResult } from '@/types/diagnostics'
import {
  buildDiagnosticsFindings,
  parseMtaStsPolicyText,
} from '@/utils/diagnostics'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createDnsAdminGuides } from '../src/services/diagnostics/createDnsAdminGuides'
import { scoreMtaSts } from '../src/services/diagnostics/scoreMtaSts'
import { mockResolveTxt } from './mockResolveTxt'
import { makeHealthyDnsDiagnostics } from './setup/makeHealthyDnsDiagnostics'

const safeFetch = vi.hoisted(() => vi.fn())
vi.mock('node:dns/promises', () => ({
  default: { resolveTxt: mockResolveTxt },
}))
vi.mock('@/services/security', async (original) => ({
  ...(await original<object>()),
  safeFetch,
}))

const { resolveMtaSts } =
  await import('../src/services/diagnostics/resolveMtaSts')
const { resolveTlsRpt } =
  await import('../src/services/diagnostics/resolveTlsRpt')

const MX_HOST = 'mail.example.com'
const POLICY =
  'version: STSv1\r\nmode: enforce\r\nmx: mail.example.com\r\nmax_age: 604800\r\n'
const answer = (body: string, status = 200) => {
  safeFetch.mockResolvedValue({
    ok: true,
    response: new Response(body, { status }),
    error: null,
  })
}
const txt = (...records: string[]) => {
  mockResolveTxt.mockResolvedValue(records.map((record) => [record]))
}
const withPolicy = (
  mtaSts: Partial<MtaStsResult>,
  exchanges: string[],
): DnsDiagnostics => {
  const dns = makeHealthyDnsDiagnostics()
  return {
    ...dns,
    mx: exchanges.map((exchange) => ({ exchange, priority: 10 })),
    mtaSts: { ...dns.mtaSts, valid: true, mode: 'enforce', ...mtaSts },
  }
}
const finding = (dns: DnsDiagnostics, id = 'mtaSts') =>
  buildDiagnosticsFindings({ dns, checkedAt: '2026-01-02T03:04:05Z' }).find(
    (entry) => entry.id === id,
  )

beforeEach(() => {
  mockResolveTxt.mockReset()
  safeFetch.mockReset()
})

describe('the served MTA-STS policy', () => {
  it('is read the way senders do, without following a redirect', async () => {
    txt('v=STSv1; id=1;')
    answer(POLICY)
    expect(await resolveMtaSts('ok.example.com')).toMatchObject({
      valid: true,
      policyProblem: null,
      mode: 'enforce',
      mxRecords: [MX_HOST],
    })
    expect(safeFetch).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({ followRedirects: false }),
    )
  })

  it.each([
    ['a web page', '<html>mode: enforce</html>', 'version'],
    ['no version', POLICY.replace('version: STSv1\r\n', ''), 'version'],
    ['an unknown mode', POLICY.replace('enforce', 'strict'), 'mode'],
    ['no max_age', POLICY.replace(/max_age.*/, ''), 'max_age'],
    ['no mx', POLICY.replace(/mx:.*\r\n/, ''), 'mx'],
  ])('is not usable with %s', (_label, body, reason) => {
    const fields = parseMtaStsPolicyText(body)
    expect(fields.policyProblem).toContain(reason)

    const dns = withPolicy(fields, [MX_HOST])
    expect(finding(dns)).toMatchObject({
      severity: 'high',
      state: 'Policy file not usable',
    })
    expect(scoreMtaSts(dns).earned).toBe(3)
  })

  it.each([
    [[MX_HOST], ['Mail.Example.com.'], 'pass'],
    [['*.example.com'], [MX_HOST], 'pass'],
    [['*.example.com'], ['a.mail.example.com'], 'high'],
    [['old.example.net'], [MX_HOST], 'high'],
  ])('listing %j with MX %j is %s', (mxRecords, exchanges, severity) => {
    const dns = withPolicy({ mxRecords }, exchanges)
    expect(finding(dns)?.severity).toBe(severity)
    expect(
      createDnsAdminGuides(dns).some(({ id }) => id === 'mtasts-mx-mismatch'),
    ).toBe(severity === 'high')
  })
})

describe('protocol TXT records', () => {
  it('are invalid when a domain publishes several', async () => {
    txt('v=STSv1; id=1;', 'v=STSv1; id=2;')
    answer(POLICY)
    const mtaSts = await resolveMtaSts('two.example.com')
    expect(mtaSts.valid).toBe(false)
    expect(finding(withPolicy(mtaSts, []))?.detail).toContain('2 MTA-STS')

    txt(
      'v=TLSRPTv1; rua=mailto:a@example.com',
      'v=TLSRPTv1; rua=mailto:b@example.com',
    )
    expect(await resolveTlsRpt('two.example.com')).toMatchObject({
      valid: false,
      ruaAddresses: ['mailto:a@example.com'],
    })
  })

  it('ignore other text that mentions the protocol', async () => {
    txt('hosts are listed elsewhere')
    expect((await resolveMtaSts('other.example.com')).raw).toBeNull()
  })

  it.each([
    ['reports@example.com', false],
    ['mailto:reports@example.com,reports@example.com', false],
    ['mailto:reports@example.com', true],
    ['https://reports.example.com/tls', true],
  ])('with rua=%s are valid: %s', async (rua, valid) => {
    txt(`v=TLSRPTv1; rua=${rua}`)
    const domain = `rua${String(rua.length)}.example.com`
    expect((await resolveTlsRpt(domain)).valid).toBe(valid)
  })
})
