import type { SpfTermParts } from '@/types/diagnostics'

/**
 * Returns true when an SPF term consumes a DNS lookup per RFC 7208 section
 * 4.6.4: include, redirect, a, mx, ptr and exists.
 */
export function isSpfLookupMechanism({ name, rest }: SpfTermParts): boolean {
  if (name === 'redirect') return rest.startsWith('=')
  if (name === 'include' || name === 'exists') return rest.startsWith(':')
  return ['a', 'mx', 'ptr'].includes(name) && !rest.startsWith('=')
}
