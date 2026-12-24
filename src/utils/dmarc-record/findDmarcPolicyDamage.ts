import { readDmarcTags } from './readDmarcTags'

/**
 * What is wrong with the policy tags, null when nothing is. A record damaged
 * here counts as `p=none` when it has a valid `rua` address, and as no record
 * otherwise (RFC 9989, section 4.10.1).
 */
export function findDmarcPolicyDamage(record: string): string | null {
  const tags = readDmarcTags(record)
  if (!tags.has('p')) return 'Required tag "p" (policy) is missing.'
  const labels = [
    ['p', 'policy'],
    ['sp', 'subdomain policy'],
    ['np', 'policy for non-existent subdomains'],
  ] as const
  for (const [name, label] of labels) {
    const value = tags.get(name) ?? 'none'
    if (!/^(?:none|quarantine|reject)$/i.test(value)) {
      return `Invalid ${label} "${value}". Must be none, quarantine, or reject.`
    }
  }
  return null
}
