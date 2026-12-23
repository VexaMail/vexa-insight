import { domains } from '@/lib/db'
import type { ReportTransaction } from '@/types/reports'
import { inArray } from 'drizzle-orm'

/**
 * The monitored domain a reported domain is or sits under, or null. Anyone can
 * mail a failure report, so reports about other domains are not kept. When
 * several match, the shortest one, so its subdomains share one cap.
 */
export function findMonitoredDomain(
  tx: ReportTransaction,
  reportedDomain: string,
): string | null {
  // Longest DNS name; bounds the suffixes built from a value a sender wrote.
  if (reportedDomain.length > 253) return null
  const labels = reportedDomain.toLowerCase().split('.')
  const names = labels.map((_, i) => labels.slice(i).join('.'))
  const rows = tx
    .select({ name: domains.name })
    .from(domains)
    .where(inArray(domains.name, names))
    .all()
  return rows.map((r) => r.name).sort((a, b) => a.length - b.length)[0] ?? null
}
