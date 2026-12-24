import type { PublicPtrName } from '@/types/public-check'

/** One line of evidence: a PTR name and where it resolves. */
export function describePublicPtrName({
  name,
  addresses,
}: PublicPtrName): string {
  if (addresses === null) return `${name} → DNS did not answer`
  return `${name} → ${addresses.toSorted().join(', ') || 'no address'}`
}
