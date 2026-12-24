import { describe, expect, it } from 'vitest'
import { evaluateSpf } from '../src/services/diagnostics/spfEvaluation/evaluateSpf'
import { createSpfZoneResolver } from './setup/createSpfZoneResolver'

const identity = (ip: string) => ({
  ip,
  sender: 'news@example.com',
  helo: 'mail.example.com',
})

describe('evaluateSpf: results', () => {
  it('passes an ip4 match and fails everything else at -all', async () => {
    const zone = { 'TXT example.com': [['v=spf1 ip4:192.0.2.0/24 -all']] }

    const pass = await evaluateSpf(
      identity('192.0.2.77'),
      createSpfZoneResolver(zone),
    )
    const fail = await evaluateSpf(
      identity('198.51.100.1'),
      createSpfZoneResolver(zone),
    )

    expect(pass.result).toBe('pass')
    expect(pass.lookupCount).toBe(0)
    expect(fail.result).toBe('fail')
    expect(fail.steps.map((step) => [step.term, step.matched])).toEqual([
      ['ip4:192.0.2.0/24', false],
      ['-all', true],
    ])
  })

  it('passes through an include and skips an include that fails', async () => {
    const resolver = createSpfZoneResolver({
      'TXT example.com': [
        ['v=spf1 include:a.example.net include:b.example.net ~all'],
      ],
      'TXT a.example.net': [['v=spf1 ip4:203.0.113.0/24 -all']],
      'TXT b.example.net': [['v=spf1 ip6:2001:db8::/32 -all']],
    })

    const v6 = await evaluateSpf(identity('2001:db8::1'), resolver)
    const other = await evaluateSpf(identity('198.51.100.1'), resolver)

    expect(v6.result).toBe('pass')
    expect(v6.lookupCount).toBe(2)
    expect(
      v6.steps.map(({ term, depth, matched }) => [term, depth, matched]),
    ).toEqual([
      ['include:a.example.net', 0, false],
      ['ip4:203.0.113.0/24', 1, false],
      ['-all', 1, true],
      ['include:b.example.net', 0, true],
      ['ip6:2001:db8::/32', 1, true],
    ])
    expect(other.result).toBe('softfail')
  })

  it('follows redirect= when nothing matches', async () => {
    const result = await evaluateSpf(
      identity('192.0.2.9'),
      createSpfZoneResolver({
        'TXT example.com': [['v=spf1 redirect=_spf.example.net']],
        'TXT _spf.example.net': [['v=spf1 ?all']],
      }),
    )
    expect(result.result).toBe('neutral')
    expect(result.lookupCount).toBe(1)
  })

  it('matches a and mx with CIDR lengths per family', async () => {
    const resolver = createSpfZoneResolver({
      'TXT example.com': [['v=spf1 a/30 mx//64 -all']],
      'A example.com': ['192.0.2.4'],
      'AAAA example.com': [],
      'MX example.com': [{ exchange: 'mx.example.com', priority: 10 }],
      'AAAA mx.example.com': ['2001:db8:1:2::25'],
    })

    expect((await evaluateSpf(identity('192.0.2.7'), resolver)).result).toBe(
      'pass',
    )
    expect((await evaluateSpf(identity('192.0.2.8'), resolver)).result).toBe(
      'fail',
    )
    const v6 = await evaluateSpf(identity('2001:db8:1:2::99'), resolver)
    expect(v6.result).toBe('pass')
    expect(v6.voidLookups).toEqual(['example.com'])
  })

  it('expands macros in exists against the sender identity', async () => {
    const resolver = createSpfZoneResolver({
      'TXT example.com': [['v=spf1 exists:%{ir}.%{l}._spf.%{d} -all']],
      'A 1.2.0.192.news._spf.example.com': ['127.0.0.2'],
    })

    const result = await evaluateSpf(identity('192.0.2.1'), resolver)

    expect(result.result).toBe('pass')
    expect(resolver.queries).toContain('A 1.2.0.192.news._spf.example.com')
  })

  it('matches a forward-confirmed ptr name', async () => {
    const resolver = createSpfZoneResolver({
      'TXT example.com': [['v=spf1 ptr -all']],
      'PTR 5.2.0.192.in-addr.arpa': ['out.example.com', 'spoof.example.com'],
      'A out.example.com': ['192.0.2.5'],
      'A spoof.example.com': ['198.51.100.5'],
    })
    expect((await evaluateSpf(identity('192.0.2.5'), resolver)).result).toBe(
      'pass',
    )
  })

  it('reads an IPv4-mapped IPv6 client as IPv4', async () => {
    const result = await evaluateSpf(
      identity('::FFFF:192.0.2.1'),
      createSpfZoneResolver({
        'TXT example.com': [['v=spf1 ip4:192.0.2.1 -all']],
      }),
    )
    expect(result.identity.ip).toBe('192.0.2.1')
    expect(result.result).toBe('pass')
  })

  it('returns none for a domain without SPF, ignoring other TXT records', async () => {
    const result = await evaluateSpf(
      identity('192.0.2.1'),
      createSpfZoneResolver({
        'TXT example.com': [['google-site-verification=x'], ['v=spf10']],
      }),
    )
    expect(result.result).toBe('none')
  })
})
