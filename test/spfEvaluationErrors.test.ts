import { describe, expect, it } from 'vitest'
import { evaluateSpf } from '../src/services/diagnostics/spfEvaluation/evaluateSpf'
import { createSpfZoneResolver } from './setup/createSpfZoneResolver'

const identity = {
  ip: '192.0.2.1',
  sender: 'news@example.com',
  helo: 'example.com',
}

async function evaluate(zone: Record<string, unknown[] | string>) {
  return evaluateSpf(identity, createSpfZoneResolver(zone))
}

describe('evaluateSpf: errors and limits', () => {
  it('is a permerror past ten lookups, counting only the path taken', async () => {
    const includes = Array.from(
      { length: 11 },
      (_, i) => `include:s${String(i)}.example.net`,
    )
    const zone: Record<string, unknown[]> = {
      'TXT example.com': [[`v=spf1 ${includes.join(' ')} -all`]],
    }
    for (let i = 0; i < 11; i += 1)
      zone[`TXT s${String(i)}.example.net`] = [['v=spf1 -all']]

    const overflow = await evaluate(zone)
    const early = await evaluate({
      ...zone,
      'TXT s0.example.net': [['v=spf1 ip4:192.0.2.1 -all']],
    })

    expect(overflow.result).toBe('permerror')
    expect(overflow.reason).toContain('More than 10 DNS lookups')
    // The static record count is still eleven, but this path stops at one.
    expect(early.result).toBe('pass')
    expect(early.lookupCount).toBe(1)
  })

  it('is a permerror on the third void lookup and names them', async () => {
    const result = await evaluate({
      'TXT example.com': [
        ['v=spf1 a:x.example.net a:y.example.net a:z.example.net -all'],
      ],
      'A y.example.net': [],
    })
    expect(result.result).toBe('permerror')
    expect(result.voidLookups).toEqual([
      'x.example.net',
      'y.example.net',
      'z.example.net',
    ])
  })

  it('stays within the void limit at two', async () => {
    const result = await evaluate({
      'TXT example.com': [['v=spf1 a:x.example.net a:y.example.net -all']],
    })
    expect(result.result).toBe('fail')
    expect(result.voidLookups).toHaveLength(2)
  })

  it.each([
    [
      'two SPF records',
      { 'TXT example.com': [['v=spf1 -all'], ['v=spf1 +all']] },
    ],
    [
      'an unknown mechanism',
      { 'TXT example.com': [['v=spf1 ip4:192.0.2.1 foo -all']] },
    ],
    ['an invalid CIDR', { 'TXT example.com': [['v=spf1 ip4:192.0.2.0/33']] }],
    [
      'two redirects',
      {
        'TXT example.com': [
          ['v=spf1 redirect=a.example.net redirect=b.example.net'],
        ],
      },
    ],
    [
      'an include without SPF',
      { 'TXT example.com': [['v=spf1 include:gone.example.net -all']] },
    ],
    [
      'a redirect without SPF',
      { 'TXT example.com': [['v=spf1 redirect=gone.example.net']] },
    ],
    [
      'more than ten MX names',
      {
        'TXT example.com': [['v=spf1 mx -all']],
        'MX example.com': Array.from({ length: 11 }, (_, i) => ({
          exchange: `mx${String(i)}.example.com`,
          priority: i,
        })),
      },
    ],
  ])('is a permerror for %s', async (_label, zone) => {
    expect((await evaluate(zone)).result).toBe('permerror')
  })

  it.each(['include:%{z}.example.com', 'redirect=%{z}.example.com'])(
    'is a permerror for an invalid macro in %s, even past a match',
    async (term) => {
      const { result } = await evaluate({
        'TXT example.com': [[`v=spf1 ip4:0.0.0.0/0 ${term} -all`]],
      })
      expect(result).toBe('permerror')
    },
  )

  it('is a temperror when a lookup fails, and inside an include', async () => {
    expect((await evaluate({ 'TXT example.com': 'ESERVFAIL' })).result).toBe(
      'temperror',
    )
    const nested = await evaluate({
      'TXT example.com': [['v=spf1 include:a.example.net -all']],
      'TXT a.example.net': 'ETIMEOUT',
    })
    expect(nested.result).toBe('temperror')
    expect(nested.reason).toContain('a.example.net')
    expect(nested.steps).toEqual([
      {
        domain: 'example.com',
        depth: 0,
        term: 'include:a.example.net',
        matched: null,
      },
    ])
  })

  it('refuses to resolve a name only a private resolver could answer', async () => {
    const resolver = createSpfZoneResolver({
      'TXT example.com': [['v=spf1 include:spf.corp -all']],
    })
    const result = await evaluateSpf(identity, resolver)
    expect(result.result).toBe('temperror')
    expect(resolver.queries).not.toContain('TXT spf.corp')
  })
})
