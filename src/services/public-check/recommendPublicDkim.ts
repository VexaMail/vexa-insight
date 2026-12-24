import type { PublicDkimKey } from '../../types/public-check/PublicDkimKey'

/** What to do about the keys found, worst first, and what DNS cannot show. */
export function recommendPublicDkim(
  verdicts: ReadonlySet<PublicDkimKey['verdict']>,
): string {
  const advice = [
    verdicts.has('invalid') &&
      'Publish the invalid key again as a single TXT record, exactly as your provider shows it.',
    verdicts.has('revoked') &&
      'Receivers reject signatures made with a revoked key; check that no service still signs with it.',
    verdicts.has('short') &&
      'RSA keys under 2048 bits still work, but ask your provider for a longer one.',
    'DKIM selectors cannot be enumerated. A DNS key does not prove messages are signed. Confirm the selector with your provider and use DMARC reports to check authentication.',
  ]
  return advice.filter((line) => line !== false).join(' ')
}
