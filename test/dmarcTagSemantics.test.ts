import { describe, expect, it } from 'vitest'
import { deriveDmarcSummary } from '../src/services/diagnostics/deriveDmarcSummary'
import { scoreDmarc } from '../src/services/diagnostics/scoreDmarc'
import { buildPublicDmarcCheck } from '../src/services/public-check/buildPublicDmarcCheck'
import { parsePublicDmarcPolicy } from '../src/services/public-check/parsePublicDmarcPolicy'
import { buildDmarcFinding } from '../src/utils/diagnostics/buildDmarcFinding'
import { dmarcFieldsFromTags } from '../src/utils/diagnostics/dmarcFieldsFromTags'
import { dmarcOptionsFromFields } from '../src/utils/diagnostics/dmarcOptionsFromFields'
import { readDmarcTags } from '../src/utils/dmarc-record/readDmarcTags'
import { buildDmarcRecord } from '../src/utils/record-generator'
import { makeDnsDiagnostics } from './setup/makeDnsDiagnostics'

const DAMAGED = 'p=rejct; t=y'
const RUA = 'rua=mailto:dmarc@example.com'
const record = (tags: string) => `v=DMARC1; ${tags}; ${RUA}`
const diagnose = (tags: string) =>
  makeDnsDiagnostics(deriveDmarcSummary([[record(tags)]]))

describe('DMARC tag semantics', () => {
  it.each([
    // tags, valid, applied policy, points
    ['p=reject', true, 'reject', 50],
    ['p=reject; pct=50', true, 'reject', 40],
    ['p=reject; np=reject', true, 'reject', 50],
    ['p=reject; psd=n', true, 'reject', 50],
    ['p=reject; foo=bar', true, 'reject', 50],
    ['sp=none; p=reject', true, 'reject', 50],
    ['np=none; p=reject', true, 'reject', 50],
    ['p = reject', true, 'reject', 50],
    ['p=reject; t=n', true, 'reject', 50],
    ['p=reject; t=later', true, 'reject', 50],
    ['p=reject; t=y', true, 'quarantine', 35],
    ['p=quarantine; t=Y', true, 'none', 15],
    ['p=none; t=y', true, 'none', 15],
    ['p=reject; pct=200', true, 'reject', 50],
    ['p=reject; pct=', true, 'reject', 50],
    ['p=reject; adkim=x', true, 'reject', 50],
    ['p=reject; stray', true, 'reject', 50],
    // Damaged policy tags count as p=none, whatever the others say.
    [DAMAGED, true, 'none', 15],
    ['p=reject; np=rejct', true, 'none', 15],
    ['p=reject; sp=', true, 'none', 15],
    ['sp=reject', true, 'none', 15],
    ['p=reject; p=none', false, 'none', 5],
  ])('reads %s', (tags, valid, policy, points) => {
    const dns = diagnose(tags)
    expect(dns.dmarcValid).toBe(valid)
    expect(dns.dmarcPolicy).toBe(policy)
    expect(scoreDmarc(dns).earned).toBe(points)
    expect(parsePublicDmarcPolicy(record(tags)).valid).toBe(valid)
  })

  it.each([
    ['p=reject; foo=bar', 'Unknown tag "foo"; receivers ignore it.'],
    ['p=reject; t=yes', 'Invalid t value "yes"; receivers read it as t=n.'],
    ['p=reject; psd=x', 'Invalid psd value "x"; receivers read it as psd=u.'],
    ['p=reject; pct=x', 'Invalid pct value "x"; receivers read it as pct=100.'],
    [
      'p=reject; aspf=x',
      'Invalid aspf value "x"; receivers read it as aspf=r.',
    ],
    ['p=reject; foo', '"foo" is not a tag=value pair; receivers ignore it.'],
  ])('shows what receivers skip in %s', (tags, note) => {
    const dns = diagnose(tags)
    expect(dns.dmarcWarnings).toEqual([note])
    expect(buildDmarcFinding(dns)).toMatchObject({
      severity: 'low',
      state: 'p=reject (enforced)',
      detail: note,
    })
  })

  it.each([
    ['reject', 'low', 'p=quarantine'],
    ['quarantine', 'medium', 'p=none'],
  ])('reports p=%s with t=y as test mode', (policy, severity, applied) => {
    const dns = diagnose(`p=${policy}; t=y`)
    const finding = buildDmarcFinding(dns)
    expect(finding).toMatchObject({
      severity,
      state: `p=${policy} in test mode (t=y)`,
      fix: { host: '_dmarc.example.com', value: record(`p=${policy}`) },
    })
    expect(finding.detail).toContain(applied)
    expect(scoreDmarc(dns).detail).toContain(
      `t=y lowers the published p=${policy}`,
    )
  })

  it('does not call a stored run with a misread policy test mode', () => {
    const dns = { ...diagnose('sp=none; p=reject'), dmarcPolicy: 'none' }
    expect(buildDmarcFinding(dns).state).toBe('p=none (monitoring only)')
  })

  it('keeps the tags the generator form has no field for', () => {
    const fields = dmarcFieldsFromTags(
      diagnose('p=reject; np=reject; t=y').dmarcTags,
    )
    expect(buildDmarcRecord(dmarcOptionsFromFields(fields))).toBe(
      `v=DMARC1; p=reject; ${RUA}; np=reject; t=y`,
    )
  })

  it('reports a damaged policy instead of a monitoring or test mode', () => {
    const dns = diagnose(DAMAGED)
    expect(buildDmarcFinding(dns)).toMatchObject({
      severity: 'high',
      state: 'Damaged policy, applied as p=none',
      fix: null,
    })
    expect(scoreDmarc(dns).detail).toContain('policy tags are damaged')
    expect(buildPublicDmarcCheck([[record(DAMAGED)]])).toMatchObject({
      status: 'attention',
      points: 30,
      records: [record(DAMAGED)],
    })
  })

  it.each(['rua=dmarc@example.com', 'rua=mailto:', 'ruf=mailto:a@example.com'])(
    'ignores a damaged policy with %s, which is no report address',
    (rua) => {
      expect(deriveDmarcSummary([[`v=DMARC1; p=rejct; ${rua}`]])).toMatchObject(
        { dmarcValid: false },
      )
    },
  )

  it('reads the DMARC record among unrelated TXT records', () => {
    const summary = deriveDmarcSummary([
      ['v=spf1 -all'],
      ['v=DMARC1; p=', 'reject'],
    ])
    expect(summary).toMatchObject({
      dmarc: 'v=DMARC1; p=reject',
      dmarcPolicy: 'reject',
      dmarcValid: true,
    })
    expect(deriveDmarcSummary([['v=spf1 -all']]).dmarc).toBeNull()
  })

  it('reports several DMARC records, which receivers discard', () => {
    const dns = makeDnsDiagnostics(
      deriveDmarcSummary([['v=DMARC1; p=reject'], ['v=DMARC1; p=none']]),
    )
    expect(dns).toMatchObject({ dmarcValid: false, dmarcPolicy: null })
    expect(buildDmarcFinding(dns).detail).toBe(
      '2 DMARC records are published; receivers discard them all.',
    )
  })

  it.each(['v=dmarc1; p=reject', 'v=DMARC10; p=reject', 'p=none; v=DMARC1'])(
    'keeps the misspelt record %s to report it',
    (text) => {
      expect(deriveDmarcSummary([[text]])).toMatchObject({
        dmarc: text,
        dmarcValid: false,
        dmarcWarnings: ['Record must start with v=DMARC1.'],
      })
    },
  )

  it('does not take a tag without a value for a shorter one', () => {
    expect(readDmarcTags('v=DMARC1; npx; p=reject').has('np')).toBe(false)
  })
})
