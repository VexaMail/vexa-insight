import type { ipHostnameEnrichments } from '@/lib/db'
import type { RdnsCheckState } from '@/types/ip-rdns'

/**
 * The last completed check stored on an enrichment row, or null when the row
 * has none yet: no row, only failures, or written before FCrDNS was stored.
 */
export function previousRdnsCheckState(
  row: typeof ipHostnameEnrichments.$inferSelect | undefined,
): RdnsCheckState | null {
  if (!row?.fcrdnsCheckedAt || !row.fcrdnsStatus) return null
  return { hostname: row.hostname, fcrdnsStatus: row.fcrdnsStatus }
}
