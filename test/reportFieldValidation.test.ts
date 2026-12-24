import { describe, expect, it } from 'vitest'
import { parseDmarcXml } from '../src/utils/dmarc/parseDmarcXml'

const parse = ({ domain = 'example.com', id = 'r1', org = 'Example' }) =>
  parseDmarcXml(
    Buffer.from(
      `<feedback><report_metadata><org_name>${org}</org_name><report_id>${id}</report_id><date_range><begin>1700000000</begin><end>1700086400</end></date_range></report_metadata><policy_published><domain>${domain}</domain></policy_published></feedback>`,
    ),
  )

describe('report field validation', () => {
  it.each([
    ['exa mple.com', 'a space'],
    ['example..com', 'an empty label'],
    ['.example.com', 'a leading dot'],
    ['https://example.com/', 'a URL'],
    ['user@example.com', 'an address'],
    ['192.0.2.1', 'an IP address'],
    [`${'a'.repeat(64)}.com`, 'an overlong label'],
  ])('refuses the domain "%s": %s', (domain) => {
    expect(() => parse({ domain })).toThrow(/invalid domain/)
  })

  it.each([
    'example.com',
    'Example.COM',
    'example.com.',
    '_dmarc.example.com',
    'a--b.xn--bcher-kva.example',
    'bücher.example',
    'example',
    '1.2.0.192.in-addr.arpa',
  ])('accepts the domain "%s"', (domain) => {
    expect(() => parse({ domain })).not.toThrow()
  })

  it.each([{ id: 'a\u0000b' }, { id: 'a\u001Bb' }, { org: 'a\u0007b' }])(
    'refuses control characters in %j',
    (fields) => {
      expect(() => parse(fields)).toThrow(/control characters/)
    },
  )

  it.each([
    { id: '' },
    { id: '20260601.1@mail.example.com' },
    { id: 'example.com:1700000000/1 {a|b}' },
    { id: 'отчёт-№1' },
    { id: 'folded\n  id' },
    { org: '' },
    { org: "Example & Söhne, Inc. (DMARC) 'EU'" },
    { org: 'mail.example.net' },
  ])('accepts the odd but legitimate fields %j', (fields) => {
    expect(() => parse(fields)).not.toThrow()
  })
})
