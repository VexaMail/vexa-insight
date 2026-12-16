import type { AuthResultClause } from '@/types/message-test'

/**
 * The domain SPF was checked for: the MAIL FROM domain, or the HELO name
 * when the envelope sender was null (as for bounces); null when unrecorded.
 */
export function readSpfIdentityDomain(clause: AuthResultClause): string | null {
  const identity =
    clause.properties['smtp.mailfrom'] ?? clause.properties['smtp.helo']
  if (identity === undefined) return null
  const domain = identity.slice(identity.lastIndexOf('@') + 1).toLowerCase()
  return domain === '' ? null : domain.replace(/\.$/, '')
}
