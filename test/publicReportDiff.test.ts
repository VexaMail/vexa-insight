import { describe, expect, it } from 'vitest'
import type { PublicDomainReport } from '../src/types/public-check/PublicDomainReport'
import { diffPublicReports } from '../src/utils/public-check/diffPublicReports'

const make = (status: 'pass' | 'attention', records: string[]) =>
  ({
    domain: 'example.com',
    checkedAt: '2026-01-01T00:00:00.000Z',
    score: {} as PublicDomainReport['score'],
    checks: [{ name: 'SPF', status, summary: '', recommendation: '', records }],
  }) satisfies PublicDomainReport

describe('diffPublicReports', () => {
  it('reports nothing when scans match', () => {
    expect(diffPublicReports(make('pass', ['a']), make('pass', ['a']))).toEqual(
      [],
    )
  })
  it('reports status and record changes', () => {
    expect(
      diffPublicReports(make('pass', ['a']), make('attention', ['b'])),
    ).toEqual([
      {
        name: 'SPF',
        statusBefore: 'pass',
        statusAfter: 'attention',
        dnsUnavailableBefore: false,
        dnsUnavailableAfter: false,
        summaryChanged: false,
        added: ['b'],
        removed: ['a'],
      },
    ])
  })
  it('reports a DNS availability change with unchanged status and records', () => {
    const was: PublicDomainReport = make('pass', [])
    const now = make('pass', [])
    was.checks = was.checks.map((c) => ({ ...c, dnsUnavailable: true }))
    expect(diffPublicReports(was, now)).toHaveLength(1)
  })
})
