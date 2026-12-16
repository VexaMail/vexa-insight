import type { SpfDnsResolver } from '@/types/diagnostics'

/**
 * A resolver answering from `"<RRTYPE> <name>"` keys. A string value is a
 * resolver error code; a missing key is NXDOMAIN. `queries` records every
 * query in order.
 */
export function createSpfZoneResolver(
  zone: Record<string, unknown[] | string>,
): SpfDnsResolver & { queries: string[] } {
  const queries: string[] = []
  return {
    queries,
    resolve: async (hostname, rrtype) => {
      const key = `${rrtype} ${hostname}`
      queries.push(key)
      const answer = zone[key] ?? 'ENOTFOUND'
      if (typeof answer === 'string') {
        return Promise.reject(
          Object.assign(new Error(answer), { code: answer }),
        )
      }
      return Promise.resolve(answer)
    },
  }
}
