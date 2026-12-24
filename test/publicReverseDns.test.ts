import { NextRequest } from 'next/server'
import type { Resolver } from 'node:dns/promises'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { GET } from '../app/api/public/reverse-dns/route'
import { buildPublicReverseDnsCheck } from '../src/services/public-check/buildPublicReverseDnsCheck'
import { publicCheckState } from '../src/services/public-check/publicCheckState'
import { runPublicReverseDnsCheck } from '../src/services/public-check/runPublicReverseDnsCheck'

vi.mock('../src/services/public-check/runPublicReverseDnsCheck', () => ({
  runPublicReverseDnsCheck: vi.fn(),
}))

const address = '192.0.2.10'
const dnsError = (code: string) => Object.assign(new Error(code), { code })

function resolverWith(
  names: string[] | Error,
  forward: Record<string, string[] | Error> = {},
) {
  const answer = async (name: string) => {
    const value = forward[name] ?? dnsError('ENOTFOUND')
    if (value instanceof Error) throw value
    return Promise.resolve(value)
  }
  const resolve4 = vi.fn(answer)
  const resolve6 = vi.fn(answer)
  const reverse = vi.fn(async () => {
    if (names instanceof Error) throw names
    return Promise.resolve(names)
  })
  const resolver = { reverse, resolve4, resolve6 } as unknown as Resolver
  return { resolver, resolve4, resolve6 }
}

beforeEach(() => {
  vi.clearAllMocks()
  publicCheckState.callers.clear()
  publicCheckState.pendingAddresses.clear()
  publicCheckState.count = 0
  publicCheckState.startedAt = 0
})

describe('public reverse DNS check', () => {
  it('passes when any of the names leads back to the address', async () => {
    const { resolver } = resolverWith(['b.example.com', 'A.example.com'], {
      'a.example.com': ['192.0.2.99'],
      'b.example.com': ['192.0.2.11', address],
    })
    const check = await buildPublicReverseDnsCheck(resolver, address)
    expect(check.status).toBe('pass')
    expect(check.summary).toContain('b.example.com')
    expect(check.records).toEqual([
      'a.example.com → 192.0.2.99',
      'b.example.com → 192.0.2.10, 192.0.2.11',
    ])
  })
  it('matches an IPv6 address however it is written', async () => {
    const { resolver, resolve4 } = resolverWith(['mail.example.com'], {
      'mail.example.com': ['2001:db8:0:0:0:0:0:10'],
    })
    const check = await buildPublicReverseDnsCheck(resolver, '2001:db8::10')
    expect(check.status).toBe('pass')
    expect(resolve4).not.toHaveBeenCalled()
  })
  it('tells no name from a name that leads elsewhere', async () => {
    const missing = resolverWith(dnsError('ENOTFOUND')).resolver
    const elsewhere = resolverWith(['mail.example.com'], {
      'mail.example.com': ['192.0.2.99'],
    }).resolver
    const [none, other] = await Promise.all([
      buildPublicReverseDnsCheck(missing, address),
      buildPublicReverseDnsCheck(elsewhere, address),
    ])
    expect([none.status, other.status]).toEqual(['attention', 'attention'])
    expect(none.summary).toContain('no PTR record')
    expect(other.summary).toContain('does not resolve back')
  })
  it('stays unknown when DNS fails, at either step', async () => {
    const reverseFails = resolverWith(dnsError('ETIMEOUT')).resolver
    const forwardFails = resolverWith(['a.example.com', 'b.example.com'], {
      'a.example.com': ['192.0.2.99'],
      'b.example.com': dnsError('ESERVFAIL'),
    }).resolver
    const [reverse, forward] = await Promise.all([
      buildPublicReverseDnsCheck(reverseFails, address),
      buildPublicReverseDnsCheck(forwardFails, address),
    ])
    expect(reverse).toMatchObject({ status: 'unknown', dnsUnavailable: true })
    expect(forward.status).toBe('unknown')
    expect(forward.records).toContain('b.example.com → DNS did not answer')
  })
  it('resolves ten names at most and never a private one', async () => {
    const many = Array.from(
      { length: 40 },
      (_, index) => `host-${String(index)}.example.com`,
    )
    const crowded = resolverWith(many)
    const check = await buildPublicReverseDnsCheck(crowded.resolver, address)
    expect(crowded.resolve4).toHaveBeenCalledTimes(10)
    expect(check.status).toBe('unknown')

    const internal = resolverWith(['localhost', 'db.internal'])
    await buildPublicReverseDnsCheck(internal.resolver, address)
    expect(internal.resolve4).not.toHaveBeenCalled()
  })
})

describe('GET /api/public/reverse-dns', () => {
  const ask = async (ip: string) =>
    GET(
      new NextRequest(
        `https://insight.vexamail.com/api/public/reverse-dns?ip=${encodeURIComponent(ip)}`,
      ),
    )

  it.each(['', 'example.com', '10.0.0.1', '::1', 'fe80::1%eth0', '8.8.8'])(
    'refuses %j before any DNS work',
    async (ip) => {
      expect((await ask(ip)).status).toBe(400)
      expect(runPublicReverseDnsCheck).not.toHaveBeenCalled()
    },
  )
  it('spends the same budget as the domain check', async () => {
    publicCheckState.startedAt = Date.now()
    publicCheckState.count = 60
    const response = await ask('8.8.8.8')
    expect(response.status).toBe(429)
    expect(response.headers.get('retry-after')).toBe('60')
  })
  it('shares a running lookup and starts four at most', async () => {
    vi.mocked(runPublicReverseDnsCheck).mockImplementation(
      async () => new Promise(() => {}),
    )
    for (const ip of ['8.8.8.1', '8.8.8.1', '8.8.8.2', '8.8.8.3', '8.8.8.4'])
      void ask(ip)
    expect((await ask('8.8.8.5')).status).toBe(503)
    expect(runPublicReverseDnsCheck).toHaveBeenCalledTimes(4)
  })
})
