import { afterEach, describe, expect, it, vi } from 'vitest'
import { evaluateSpf } from '../src/services/diagnostics/spfEvaluation/evaluateSpf'
import { createSpfZoneResolver } from './setup/createSpfZoneResolver'

const identity = {
  ip: '192.0.2.1',
  sender: 'news@example.com',
  helo: 'example.com',
}
const reverse = 'PTR 1.2.0.192.in-addr.arpa'

describe('evaluateSpf: what counts against the limits', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('counts mail exchangers without an address as void', async () => {
    const result = await evaluateSpf(
      identity,
      createSpfZoneResolver({
        'TXT example.com': [['v=spf1 mx ip4:192.0.2.1 -all']],
        'MX example.com': ['a', 'b', 'c'].map((name, priority) => ({
          exchange: `${name}.example.com`,
          priority,
        })),
      }),
    )
    expect(result.result).toBe('permerror')
    expect(result.voidLookups).toEqual([
      'a.example.com',
      'b.example.com',
      'c.example.com',
    ])
  })

  it('counts PTR names that do not resolve as void', async () => {
    const result = await evaluateSpf(
      identity,
      createSpfZoneResolver({
        'TXT example.com': [['v=spf1 ptr -all']],
        [reverse]: ['gone.example.com', 'out.example.com'],
        'A out.example.com': ['192.0.2.1'],
      }),
    )
    expect(result.result).toBe('pass')
    expect(result.voidLookups).toEqual(['gone.example.com'])
  })

  it('counts the record an include does not find, not the sender domain', async () => {
    const included = await evaluateSpf(
      identity,
      createSpfZoneResolver({
        'TXT example.com': [['v=spf1 include:gone.example.net -all']],
      }),
    )
    const none = await evaluateSpf(identity, createSpfZoneResolver({}))
    expect(included.voidLookups).toEqual(['gone.example.net'])
    expect(none).toMatchObject({ result: 'none', voidLookups: [] })
  })

  it('spends a lookup on the %{p} macro', async () => {
    const result = await evaluateSpf(
      identity,
      createSpfZoneResolver({
        'TXT example.com': [['v=spf1 exists:%{p}._spf.example.com -all']],
        [reverse]: ['out.example.com'],
        'A out.example.com': ['192.0.2.1'],
        'A out.example.com._spf.example.com': ['127.0.0.2'],
      }),
    )
    expect(result).toMatchObject({ result: 'pass', lookupCount: 2 })
  })

  it('queries a macro name that is no hostname, in a public zone only', async () => {
    const sender = 'news+offers@example.com'
    const open = createSpfZoneResolver({
      'TXT example.com': [['v=spf1 exists:%{l}._spf.%{d} -all']],
      'A news+offers._spf.example.com': ['127.0.0.2'],
    })
    const internal = createSpfZoneResolver({
      'TXT example.com': [['v=spf1 exists:%{l}.db.corp -all']],
    })
    expect((await evaluateSpf({ ...identity, sender }, open)).result).toBe(
      'pass',
    )
    expect((await evaluateSpf({ ...identity, sender }, internal)).result).toBe(
      'temperror',
    )
    expect(internal.queries).toEqual(['TXT example.com'])
  })

  it.each(['0:0:0:0:0:ffff:192.0.2.1', '::ffff:c000:201'])(
    'reads %s as the IPv4 client it carries',
    async (ip) => {
      const result = await evaluateSpf(
        { ...identity, ip },
        createSpfZoneResolver({
          'TXT example.com': [['v=spf1 ip4:192.0.2.1 -all']],
        }),
      )
      expect(result.identity.ip).toBe('192.0.2.1')
      expect(result.result).toBe('pass')
    },
  )

  it('ends as temperror when a query outlasts the budget', async () => {
    vi.useFakeTimers()
    const outcome = evaluateSpf(identity, {
      resolve: async () => new Promise<never>(() => undefined),
    })
    await vi.advanceTimersByTimeAsync(20_000)
    expect(await outcome).toMatchObject({
      result: 'temperror',
      reason: 'The evaluation ran out of time',
    })
  })
})
