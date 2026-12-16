import type { SpfDnsResolver } from '@/types/diagnostics'
import { Resolver } from 'node:dns/promises'

/** The system resolver, with a short per-query timeout and one retry. */
export function createSpfResolver(): SpfDnsResolver {
  return new Resolver({ timeout: 2_000, tries: 2 })
}
