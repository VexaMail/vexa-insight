import { describe, expect, it } from 'vitest'
import { normalizeDkimAuthResult } from '../src/utils/dmarc/normalizeDkimAuthResult'
import { normalizeDkimResults } from '../src/utils/dmarc/normalizeDkimResults'
import { normalizePolicyOverrides } from '../src/utils/dmarc/normalizePolicyOverrides'
import { normalizePolicyOverrideType } from '../src/utils/dmarc/normalizePolicyOverrideType'
import { normalizeSpfAuthResult } from '../src/utils/dmarc/normalizeSpfAuthResult'
import { parser } from '../src/utils/dmarc/parser'
import { readAuthResults } from '../src/utils/dmarc/readAuthResults'

const HEADER_FROM = 'example.com'

describe('normalizeSpfAuthResult', () => {
  it('maps standard values', () => {
    expect(normalizeSpfAuthResult('pass')).toBe('pass')
    expect(normalizeSpfAuthResult('fail')).toBe('fail')
    expect(normalizeSpfAuthResult('softfail')).toBe('softfail')
  })
  it('coerces alternative spacings to standard enum', () => {
    expect(normalizeSpfAuthResult('perm_error')).toBe('permerror')
    expect(normalizeSpfAuthResult('temp_error')).toBe('temperror')
    expect(normalizeSpfAuthResult(' Temperror ')).toBe('temperror')
  })
  it('falls back to none for unknown values', () => {
    expect(normalizeSpfAuthResult('weird')).toBe('none')
    expect(normalizeSpfAuthResult(null)).toBe('none')
  })
})

describe('normalizeDkimAuthResult', () => {
  it('maps standard values', () => {
    expect(normalizeDkimAuthResult('pass')).toBe('pass')
    expect(normalizeDkimAuthResult('fail')).toBe('fail')
  })
  it('falls back to none for unknown values', () => {
    expect(normalizeDkimAuthResult('weird')).toBe('none')
    expect(normalizeDkimAuthResult(null)).toBe('none')
    expect(normalizeDkimAuthResult(undefined)).toBe('none')
  })
})

describe('normalizePolicyOverrideType', () => {
  it('maps known types', () => {
    expect(normalizePolicyOverrideType('forwarded')).toBe('forwarded')
    expect(normalizePolicyOverrideType('local_policy')).toBe('local_policy')
  })
  it('falls back to other for unknown types', () => {
    expect(normalizePolicyOverrideType('weird')).toBe('other')
    expect(normalizePolicyOverrideType(null)).toBe('other')
  })
})

describe('normalizeDkimResults', () => {
  it('handles empty results', () => {
    expect(normalizeDkimResults(null, HEADER_FROM)).toEqual([])
  })
  it('handles object correctly (single DKIM signature)', () => {
    const raw = { domain: HEADER_FROM, selector: 's1', result: 'pass' }
    const res = normalizeDkimResults(raw, HEADER_FROM)
    expect(res).toBeInstanceOf(Array)
    expect(res).toHaveLength(1)
    expect(res).toEqual([
      {
        domain: HEADER_FROM,
        selector: 's1',
        result: 'pass',
        isAligned: true,
      },
    ])
  })
  it('handles arrays correctly (multiple DKIM signatures)', () => {
    const raw = [
      { domain: HEADER_FROM, selector: 's1', result: 'pass' },
      { domain: 'other.com', selector: 's2', result: 'fail' },
    ]
    const res = normalizeDkimResults(raw, HEADER_FROM)
    expect(res).toHaveLength(2)
    expect(res.map((r) => r.isAligned)).toEqual([true, false])
  })
})

describe('normalizePolicyOverrides', () => {
  it('handles empty results', () => {
    expect(normalizePolicyOverrides(null)).toEqual([])
  })
  it('handles object correctly', () => {
    const raw = { type: 'forwarded', comment: 'trusted' }
    const res = normalizePolicyOverrides(raw)
    expect(res).toHaveLength(1)
    expect(res).toEqual([{ type: 'forwarded', comment: 'trusted' }])
  })
  it('handles arrays correctly', () => {
    const raw = [
      { type: 'forwarded', comment: 'A' },
      { type: 'local_policy', comment: 'B' },
      { type: 'unknown_type', comment: 'C' },
    ]
    const res = normalizePolicyOverrides(raw)
    expect(res).toHaveLength(3)
    // the third type is unknown and normalized to `other`
    expect(res.map((r) => r.type)).toEqual([
      'forwarded',
      'local_policy',
      'other',
    ])
  })
})

describe('readAuthResults with several spf elements', () => {
  const spf = (scope: string, result: string) =>
    `<spf><scope>${scope}</scope><result>${result}</result></spf>`

  it.each([
    ['the mfrom result', spf('helo', 'none') + spf('mfrom', 'pass'), 'pass'],
    ['mfrom over helo', spf('helo', 'pass') + spf('mfrom', 'fail'), 'fail'],
    ['a pass without mfrom', spf('', 'none') + spf('helo', 'pass'), 'pass'],
    ['the first otherwise', spf('', 'softfail') + spf('', 'none'), 'softfail'],
    ['past an empty element', `<spf/>${spf('mfrom', 'pass')}`, 'pass'],
    ['a single element', spf('helo', 'neutral'), 'neutral'],
    ['none without an element', '', 'none'],
  ])('reads %s', (_name, elements, expected) => {
    const record = parser.parse(
      `<auth_results>${elements}</auth_results>`,
    ) as Record<string, unknown>
    expect(readAuthResults(record, HEADER_FROM).spfAuthResult).toBe(expected)
  })
})
