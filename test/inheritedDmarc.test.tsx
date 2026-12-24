// @vitest-environment jsdom
import { render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { DomainDnsTab } from '../src/components/domains/DomainDnsTab'
import { buildDiagnosticsDnsSummary } from '../src/services/ai/use-cases/buildDiagnosticsDnsSummary'
import { computeDomainScore } from '../src/services/diagnostics/computeDomainScore'
import { dnsAdminGuideRules } from '../src/services/diagnostics/dnsAdminGuides/dnsAdminGuideRules'
import type { DnsDiagnostics } from '../src/types/diagnostics'
import { buildDmarcFinding } from '../src/utils/diagnostics/buildDmarcFinding'
import { mockResolveTxt } from './mockResolveTxt'
import { makeDnsDiagnostics } from './setup/makeDnsDiagnostics'

vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(),
}))
vi.mock('node:dns/promises', () => ({
  default: { resolveTxt: mockResolveTxt },
}))

const { resolveDmarc } =
  await import('../src/services/diagnostics/resolveDmarc')
const { trackDnsLookupFailures } =
  await import('../src/services/diagnostics/trackDnsLookupFailures')

const PARENT = 'example.com'
const DOMAIN = 'news.example.com'
const RUA = 'rua=mailto:dmarc@example.com'
const REJECT = `v=DMARC1; p=reject; ${RUA}`

function publish(records: Record<string, string | Error>): void {
  mockResolveTxt.mockImplementation(async (host: string) => {
    const answer = records[host]
    if (answer instanceof Error) throw answer
    return Promise.resolve(answer === undefined ? [] : [[answer]])
  })
}

function inherited(record: string, policy: string): DnsDiagnostics {
  return makeDnsDiagnostics({
    domain: DOMAIN,
    dmarc: null,
    dmarcPolicy: null,
    dmarcValid: false,
    dmarcInherited: { source: PARENT, record, policy },
  })
}

function dmarcCheck(dns: DnsDiagnostics) {
  return computeDomainScore(dns).checks.find((check) => check.id === 'dmarc')
}

function dmarcGuideIds(dns: DnsDiagnostics): string[] {
  return dnsAdminGuideRules
    .filter((rule) => rule.applies(dns))
    .map((rule) => rule.build(dns).id)
    .filter((id) => id.includes('dmarc'))
}

afterEach(() => {
  vi.resetAllMocks()
})

describe('resolveDmarc', () => {
  it.each([
    [REJECT, 'reject'],
    [`v=DMARC1; p=reject; sp=none; ${RUA}`, 'none'],
    [`v=DMARC1; p=none; sp=reject; ${RUA}`, 'reject'],
    [`v=DMARC1; p=reject; t=y; ${RUA}`, 'quarantine'],
  ])('applies the parent record %s as p=%s', async (record, policy) => {
    publish({ '_dmarc.example.com': record })
    expect(await resolveDmarc(DOMAIN)).toMatchObject({
      dmarc: null,
      dmarcPolicy: null,
      dmarcInherited: { source: PARENT, record, policy },
    })
  })

  it.each(['v=spf1 -all', 'some-verification=abc'])(
    'inherits past the wildcard TXT answer %s',
    async (text) => {
      publish({
        '_dmarc.news.example.com': text,
        '_dmarc.example.com': REJECT,
      })
      expect((await resolveDmarc(DOMAIN)).dmarcInherited?.policy).toBe('reject')
    },
  )

  it('inherits p=none from a parent with a damaged sp', async () => {
    publish({ '_dmarc.example.com': `v=DMARC1; p=reject; sp=rejct; ${RUA}` })
    expect((await resolveDmarc(DOMAIN)).dmarcInherited?.policy).toBe('none')
  })

  it('prefers the record of the domain itself and asks nobody else', async () => {
    publish({
      '_dmarc.news.example.com': 'v=DMARC1; p=none',
      '_dmarc.example.com': REJECT,
    })
    expect(await resolveDmarc(DOMAIN)).toMatchObject({
      dmarcPolicy: 'none',
      dmarcInherited: null,
    })
    expect(mockResolveTxt).toHaveBeenCalledTimes(1)
  })

  it('has nothing to inherit when no parent has a record', async () => {
    publish({})
    const { value, failedHosts } = await trackDnsLookupFailures(async () =>
      resolveDmarc(DOMAIN),
    )
    expect(value).toMatchObject({ dmarc: null, dmarcInherited: null })
    expect(failedHosts).toEqual([])
  })

  it.each(['_dmarc.news.example.com', '_dmarc.example.com'])(
    'reports the DMARC lookup as failed when %s does not answer',
    async (host) => {
      publish({
        [host]: Object.assign(new Error('timeout'), { code: 'ETIMEOUT' }),
      })
      const { failedHosts } = await trackDnsLookupFailures(async () =>
        resolveDmarc(DOMAIN),
      )
      expect(failedHosts).toEqual(['_dmarc.news.example.com'])
    },
  )
})

describe('a domain covered by the record of a parent', () => {
  it.each([
    ['reject', 'pass'],
    ['quarantine', 'low'],
    ['none', 'medium'],
  ])('shows an inherited p=%s with severity %s', (policy, severity) => {
    const record = `v=DMARC1; p=${policy}; ${RUA}`
    expect(buildDmarcFinding(inherited(record, policy))).toMatchObject({
      severity,
      state: `p=${policy} inherited from example.com`,
      observed: record,
      fix: null,
    })
  })

  it('scores like the same record published on the domain', () => {
    const own = dmarcCheck(makeDnsDiagnostics({ dmarc: REJECT }))
    const parent = dmarcCheck(inherited(REJECT, 'reject'))
    expect(parent?.earned).toBe(own?.earned)
    expect(parent?.detail).toContain('Inherited from example.com.')
  })

  it('does not blame t=y for a policy that sp lowers', () => {
    const check = dmarcCheck(
      inherited(`v=DMARC1; p=reject; sp=none; ${RUA}`, 'none'),
    )
    expect(check?.detail).toContain('p=none only monitors')
    expect(check?.detail).not.toContain('t=y')
  })

  it('asks to publish a record only when nothing covers the domain', () => {
    expect(dmarcGuideIds(inherited(REJECT, 'reject'))).toEqual([])
    expect(dmarcGuideIds(inherited('v=DMARC1; p=none', 'none'))).toEqual([
      'monitoring-only-dmarc',
    ])
    // A run stored by an older version has no `dmarcInherited`.
    expect(
      dmarcGuideIds(makeDnsDiagnostics({ dmarc: null, dmarcPolicy: null })),
    ).toEqual(['missing-dmarc'])
  })

  it('tells the assistant where the record comes from', () => {
    expect(
      buildDiagnosticsDnsSummary(inherited(REJECT, 'reject')),
    ).toMatchObject({
      dmarcRecord: REJECT,
      dmarcPolicy: 'reject',
      dmarcInheritedFrom: PARENT,
      dmarcValid: true,
    })
  })

  it('names the parent on the DNS tab', () => {
    const dns = inherited(REJECT, 'reject')
    render(
      <DomainDnsTab
        domainName={DOMAIN}
        score={computeDomainScore(dns)}
        dmarcRecord={dns.dmarc}
        dmarcInherited={dns.dmarcInherited}
      />,
    )
    expect(
      screen.getByText(/Inherited from example\.com: v=DMARC1; p=reject/),
    ).toBeTruthy()
  })
})
