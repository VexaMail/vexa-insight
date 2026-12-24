import type { DnsDiagnostics } from '@/types/diagnostics'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { buildDiagnosticsFindings } from '../src/utils/diagnostics'
import { mockResolveMx } from './mockResolveMx'
import { mockResolveTxt } from './mockResolveTxt'
import { findSpfCheck } from './setup/findSpfCheck'
import { mockSpfZone } from './setup/mockSpfZone'
import { resetSpfDiagnosticsCache } from './setup/resetSpfDiagnosticsCache'
import { SPF_CATEGORY } from './setup/spfCategoryNames'

vi.mock('node:dns/promises', () => ({
  default: { resolveTxt: mockResolveTxt, resolveMx: mockResolveMx },
}))

beforeAll(async () => {
  await import('../src/services/diagnostics/getDomainDnsRecords')
}, 60_000)

afterEach(() => {
  vi.resetAllMocks()
  resetSpfDiagnosticsCache()
})

const ROOT = 'example.com'
const HEAVY = `v=spf1 ${Array.from({ length: 7 }, (_, i) => `a:h${String(i)}.example.net`).join(' ')} -all`

async function diagnose(zone: Record<string, string>): Promise<DnsDiagnostics> {
  const { getDomainDnsRecords } =
    await import('../src/services/diagnostics/getDomainDnsRecords')
  mockSpfZone(zone)
  mockResolveMx.mockResolvedValue([])
  return getDomainDnsRecords(ROOT)
}

function spfFinding(dns: DnsDiagnostics) {
  return buildDiagnosticsFindings({
    dns,
    checkedAt: '2026-01-02T03:04:05.000Z',
  }).find((entry) => entry.id === 'spf')
}

describe('SPF records that receivers answer with permerror', () => {
  it.each([
    [
      'a misspelled mechanism',
      { [ROOT]: 'v=spf1 ipv4:192.0.2.1 -all' },
      'ipv4:192.0.2.1',
    ],
    [
      'an include that has no SPF record',
      { [ROOT]: 'v=spf1 include:gone.example.net -all' },
      'gone.example.net is referenced but publishes no SPF record',
    ],
    [
      'an include whose own record is misspelled',
      {
        [ROOT]: 'v=spf1 include:a.example.net -all',
        'a.example.net': 'v=spf1 ip4:192.0.2.999 -all',
      },
      'a.example.net has an error',
    ],
    [
      'an include loop',
      {
        [ROOT]: 'v=spf1 include:a.example.net -all',
        'a.example.net': `v=spf1 include:${ROOT} -all`,
      },
      'example.com includes itself',
    ],
  ])('reports %s as invalid', async (_label, zone, reason) => {
    const dns = await diagnose(zone)

    expect(dns.spfValid).toBe(false)
    expect(dns.spfWarning).toContain(reason)
    expect(spfFinding(dns)).toMatchObject({
      severity: 'high',
      tileValue: 'Invalid',
    })
  })

  it('counts nested lookups against the limit', async () => {
    const dns = await diagnose({
      [ROOT]: 'v=spf1 include:a.example.net include:b.example.net -all',
      'a.example.net': HEAVY,
      'b.example.net': HEAVY,
    })
    const check = findSpfCheck(
      dns.spfValidationCategories,
      SPF_CATEGORY.limits,
      'DNS lookup limit (max 10)',
    )

    expect(dns.spfValid).toBe(false)
    expect(dns.spfWarning).toContain('16 DNS lookups')
    expect(check?.passed).toBe(false)
    expect(check?.detail).toContain('16 DNS lookups')
  })

  it('names the unreadable term in the syntax check', async () => {
    const dns = await diagnose({ [ROOT]: 'v=spf1 ipv4:192.0.2.1 -all' })
    const check = findSpfCheck(
      dns.spfValidationCategories,
      SPF_CATEGORY.syntax,
      'Valid SPF record',
    )

    expect(check?.passed).toBe(false)
    expect(check?.detail).toContain('ipv4:192.0.2.1')
  })
})

describe('SPF records that receivers can evaluate', () => {
  it('stay valid when an include could not be looked up', async () => {
    const { getDomainDnsRecords } =
      await import('../src/services/diagnostics/getDomainDnsRecords')
    mockResolveTxt.mockImplementation(async (host: string) => {
      if (host === ROOT) {
        return Promise.resolve([['v=spf1 include:a.example.net -all']])
      }
      return Promise.reject(
        Object.assign(new Error('timeout'), { code: 'ETIMEOUT' }),
      )
    })
    mockResolveMx.mockResolvedValue([])

    const dns = await getDomainDnsRecords(ROOT)

    expect(dns.spfTree?.children[0]?.lookupFailed).toBe(true)
    expect(dns.spfValid).toBe(true)
  })

  it('ignore the mechanisms after all', async () => {
    const dns = await diagnose({
      [ROOT]: 'v=spf1 mx -all include:gone.example.net',
    })

    expect(dns.spfValid).toBe(true)
    expect(dns.spfTree?.lookupCount).toBe(1)
  })
})
