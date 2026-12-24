import { describe, expect, it } from 'vitest'
import { analyzeSpfRecord } from '../src/services/diagnostics/analyzeSpfRecord'
import { createDnsAdminGuides } from '../src/services/diagnostics/createDnsAdminGuides'
import { deriveSpfSummary } from '../src/services/diagnostics/deriveSpfSummary'
import { buildDiagnosticsFindings } from '../src/utils/diagnostics'
import { findSpfCheck } from './setup/findSpfCheck'
import { makeDnsDiagnostics } from './setup/makeDnsDiagnostics'
import { SPF_CATEGORY } from './setup/spfCategoryNames'

const OPEN_RECORDS = ['v=spf1 +all', 'v=spf1 mx all', 'v=spf1 mx +ALL']
const STRICT_CHECK = 'Strict enforcement (-all)'
const ALL_CHECK = 'Contains "all" mechanism'

describe('SPF records that authorize every sender', () => {
  it.each(OPEN_RECORDS)('warns about %s and fails enforcement', (spf) => {
    const { spfWarning } = deriveSpfSummary([[spf]])
    const checks = analyzeSpfRecord(spf, [spf])

    expect(spfWarning).toContain('authorizes every')
    expect(
      findSpfCheck(checks, SPF_CATEGORY.configuration, STRICT_CHECK),
    ).toMatchObject({
      passed: false,
      detail: expect.stringContaining('+all') as string,
    })
    expect(findSpfCheck(checks, SPF_CATEGORY.syntax, ALL_CHECK)?.passed).toBe(
      true,
    )
  })

  it.each(OPEN_RECORDS)('reports %s as urgent, not as valid', (spf) => {
    const dns = makeDnsDiagnostics({ ...deriveSpfSummary([[spf]]) })
    const finding = buildDiagnosticsFindings({
      dns,
      checkedAt: '2026-01-02T03:04:05.000Z',
    }).find((entry) => entry.id === 'spf')

    expect(finding).toMatchObject({
      severity: 'high',
      state: 'Authorizes every sender',
    })
    const guideIds = createDnsAdminGuides(dns).map((guide) => guide.id)
    expect(guideIds).toContain('spf-open-to-all')
    expect(guideIds).not.toContain('spf-hardening')
  })

  it('reads the qualifier of an upper-case all', () => {
    const spf = 'v=spf1 mx -ALL'
    const checks = analyzeSpfRecord(spf, [spf])

    expect(
      findSpfCheck(checks, SPF_CATEGORY.configuration, STRICT_CHECK)?.passed,
    ).toBe(true)
    expect(deriveSpfSummary([[spf]]).spfWarning).toBeNull()
  })

  it('does not take a term that only contains ~all for a softfail', () => {
    expect(
      deriveSpfSummary([['v=spf1 include:x~all.example.com -all']]).spfWarning,
    ).toBeNull()
  })
})
