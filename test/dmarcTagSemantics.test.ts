import { describe, expect, it } from 'vitest'
import { deriveDmarcSummary } from '../src/services/diagnostics/deriveDmarcSummary'
import { scoreDmarc } from '../src/services/diagnostics/scoreDmarc'
import { parsePublicDmarcPolicy } from '../src/services/public-check/parsePublicDmarcPolicy'
import { buildDmarcFinding } from '../src/utils/diagnostics/buildDmarcFinding'
import { dmarcFieldsFromTags } from '../src/utils/diagnostics/dmarcFieldsFromTags'
import { dmarcOptionsFromFields } from '../src/utils/diagnostics/dmarcOptionsFromFields'
import { readDmarcTags } from '../src/utils/dmarc-record/readDmarcTags'
import { buildDmarcRecord } from '../src/utils/record-generator'
import { makeDnsDiagnostics } from './setup/makeDnsDiagnostics'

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
    ['p=rejct; t=y', false, 'rejct', 5],
    ['p=reject; np=rejct', false, 'reject', 5],
    ['sp=reject', false, null, 5],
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

  it('does not take a tag without a value for a shorter one', () => {
    expect(readDmarcTags('v=DMARC1; npx; p=reject').has('np')).toBe(false)
  })
})
