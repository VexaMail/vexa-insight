import type { Resolver } from 'node:dns/promises'
import { describe, expect, it, vi } from 'vitest'
import { buildPublicDkimCheck } from '../src/services/public-check/buildPublicDkimCheck'
import { dkimRsa1024PublicKey } from './setup/dkimRsa1024PublicKey'
import { dkimRsa2048PublicKey } from './setup/dkimRsa2048PublicKey'

const revoked = 'v=DKIM1; p='
const strong = `v=DKIM1; k=rsa; p=${dkimRsa2048PublicKey}`

/** Answers TXT queries by selector; every other name gets `otherwise`. */
function check(
  answers: Readonly<Record<string, string[]>>,
  selector?: string,
  otherwise: string[] = [],
) {
  const resolveTxt = vi.fn((name: string) => {
    const records = answers[name.split('.')[0] ?? ''] ?? otherwise
    return records.map((record) => [record])
  })
  const resolver = { resolveTxt } as unknown as Resolver
  return {
    resolveTxt,
    result: buildPublicDkimCheck(resolver, 'example.com', selector),
  }
}

describe('public DKIM lookup at one selector', () => {
  it('queries only that selector and never claims mail is signed', async () => {
    const { resolveTxt, result } = check({ s2026: [strong] }, 's2026')
    expect(await result).toMatchObject({
      status: 'unknown',
      summary: '1 usable signing key found at selector s2026.',
      dkimKeys: [
        { selector: 's2026', verdict: 'usable', detail: 'RSA, 2048 bits' },
      ],
      records: [`s2026: ${strong}`],
    })
    expect(resolveTxt).toHaveBeenCalledExactlyOnceWith(
      's2026._domainkey.example.com',
    )
  })

  it.each([
    {
      label: 'a short key',
      records: [`p=${dkimRsa1024PublicKey}`],
      status: 'unknown',
      verdict: 'short',
      detail: 'RSA, 1024 bits',
    },
    {
      label: 'an Ed25519 key',
      records: [
        `v=DKIM1; k=ed25519; p=${Buffer.alloc(32, 7).toString('base64')}`,
      ],
      status: 'unknown',
      verdict: 'usable',
      detail: 'Ed25519, 256 bits',
    },
    {
      label: 'a revoked key',
      records: [revoked],
      status: 'attention',
      verdict: 'revoked',
      detail: 'The published key is empty, which means it was revoked.',
    },
    {
      label: 'a damaged key',
      records: ['v=DKIM1; p=AAAA'],
      status: 'attention',
      verdict: 'invalid',
      detail: 'Public key is not a valid RSA public key.',
    },
    {
      label: 'two records',
      records: [strong, revoked],
      status: 'attention',
      verdict: 'invalid',
      detail: '2 TXT records are published here; receivers expect one.',
    },
  ])('reads $label', async ({ records, status, verdict, detail }) => {
    const result = await check({ s1: records }, 's1').result
    expect(result.status).toBe(status)
    expect(result.dkimKeys).toEqual([{ selector: 's1', verdict, detail }])
  })

  it('ignores a TXT record that is not a DKIM key', async () => {
    const result = await check({}, 's1', ['v=spf1 -all']).result
    expect(result.dkimKeys).toEqual([])
    expect(result.summary).toBe('No signing key found at selector s1.')
  })

  it('distinguishes a DKIM timeout from a missing selector', async () => {
    const resolveTxt = vi.fn().mockRejectedValue({ code: 'ETIMEOUT' })
    const result = await buildPublicDkimCheck(
      { resolveTxt } as unknown as Resolver,
      'example.com',
      's1',
    )
    expect(result.dnsUnavailable).toBe(true)
    expect(result.summary).toContain('could not finish')
  })
})

describe('public DKIM discovery at the common selectors', () => {
  it('lists a revoked old selector without asking for attention', async () => {
    const result = await check({ google: [strong], selector1: [revoked] })
      .result
    expect(result.status).toBe('unknown')
    expect(result.summary).toBe(
      '1 usable signing key found at common selectors. 1 more cannot be used.',
    )
  })

  it('does not list a wildcard revocation as a key of each selector', async () => {
    const result = await check({ google: [strong] }, undefined, [revoked])
      .result
    expect(result.dkimKeys?.map((key) => key.selector)).toEqual(['google'])
  })
})
