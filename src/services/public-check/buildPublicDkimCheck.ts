import type { Resolver } from 'node:dns/promises'
import type { PublicCheck } from '../../types/public-check/PublicCheck'
import { describePublicDkimLookup } from './describePublicDkimLookup'
import { findPublicDkimKeys } from './findPublicDkimKeys'
import { recommendPublicDkim } from './recommendPublicDkim'

/**
 * The DKIM keys DNS publishes. A usable key stays "not verified", since DNS
 * cannot show that mail is signed. A revoked one needs attention only at the
 * selector that was asked for: old selectors are revoked in a normal rotation.
 */
export async function buildPublicDkimCheck(
  resolver: Resolver,
  domain: string,
  selector?: string,
): Promise<PublicCheck> {
  const { keys, unavailable } = await findPublicDkimKeys(
    resolver,
    domain,
    selector,
  )
  const verdicts = new Set(keys.map((key) => key.verdict))
  const needsAttention =
    verdicts.has('invalid') ||
    (selector !== undefined && verdicts.has('revoked'))
  return {
    name: 'DKIM',
    status: needsAttention ? 'attention' : 'unknown',
    dnsUnavailable: unavailable,
    summary: describePublicDkimLookup(keys, selector, unavailable),
    recommendation: recommendPublicDkim(verdicts),
    records: keys.flatMap((key) =>
      key.records.map((record) => `${key.selector}: ${record}`),
    ),
    dkimKeys: keys.map(({ selector, verdict, detail }) => ({
      selector,
      verdict,
      detail,
    })),
  }
}
