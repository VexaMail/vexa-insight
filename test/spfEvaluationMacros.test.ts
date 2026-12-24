import { describe, expect, it } from 'vitest'
import { expandSpfMacros } from '../src/services/diagnostics/spfEvaluation/expandSpfMacros'

// The examples of RFC 7208 section 7.4.
const domain = 'email.example.com'
const context = {
  identity: {
    ip: '192.0.2.3',
    sender: 'strong-bad@email.example.com',
    helo: 'mx.example.org',
  },
  domain,
  validatedName: 'unknown',
}

describe('expandSpfMacros', () => {
  it.each([
    ['%{s}', 'strong-bad@email.example.com'],
    ['%{o}', domain],
    ['%{d}', domain],
    ['%{d4}', domain],
    ['%{d3}', domain],
    ['%{d2}', 'example.com'],
    ['%{d1}', 'com'],
    ['%{dr}', 'com.example.email'],
    ['%{d2r}', 'example.email'],
    ['%{l}', 'strong-bad'],
    ['%{l-}', 'strong.bad'],
    ['%{lr}', 'strong-bad'],
    ['%{lr-}', 'bad.strong'],
    ['%{l1r-}', 'strong'],
    ['%{ir}.%{v}._spf.%{d2}', '3.2.0.192.in-addr._spf.example.com'],
    ['%{lr-}.lp._spf.%{d2}', 'bad.strong.lp._spf.example.com'],
    [
      '%{d2}.trusted-domains.example.net',
      'example.com.trusted-domains.example.net',
    ],
    ['%{h}', 'mx.example.org'],
    ['a%%b%_c%-d', 'a%b c%20d'],
  ])('expands %s', (spec, expected) => {
    expect(expandSpfMacros(spec, context)).toBe(expected)
  })

  it('expands an IPv6 client as dotted nibbles', () => {
    const v6 = {
      ...context,
      identity: { ...context.identity, ip: '2001:db8::cb01' },
    }
    expect(expandSpfMacros('%{ir}.%{v}._spf.%{d2}', v6)).toBe(
      '1.0.b.c.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.8.b.d.0.1.0.0.2.ip6._spf.example.com',
    )
  })

  it.each([
    ['%{l1r+}', 'a.b'],
    ['%{lr+}', 'c.a.b'],
    ['%{lr}', 'b+c.a'],
  ])('splits a.b+c only on the delimiters of %s', (spec, expected) => {
    const tagged = {
      ...context,
      identity: { ...context.identity, sender: 'a.b+c@example.com' },
    }
    expect(expandSpfMacros(spec, tagged)).toBe(expected)
  })

  it('URL-encodes an upper-case macro', () => {
    const odd = {
      ...context,
      identity: { ...context.identity, sender: 'a/b@example.com' },
    }
    expect(expandSpfMacros('%{L}', odd)).toBe('a%2Fb')
  })

  it.each(['%{c}', '%{x}', '%{d0}', '%z', '%{d', 'trailing%'])(
    'rejects %s as a permerror',
    (spec) => {
      expect(() => expandSpfMacros(spec, context)).toThrow(
        expect.objectContaining({ result: 'permerror' }),
      )
    },
  )
})
