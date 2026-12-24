import {
  forensicReports,
  ipAddresses,
  ipHostnameEnrichments,
  ipRdnsChanges,
  sourceReviews,
} from '@/lib/db'
import type { IpSpelling } from '@/types/geoip'
import type { ReportTransaction } from '@/types/reports'
import { normalizeIp } from '@/utils/geoip'
import { like } from 'drizzle-orm'

/** Every stored IPv6 address that is not in the form `normalizeIp` writes. */
export function findOtherIpSpellings(tx: ReportTransaction): IpSpelling[] {
  const columns = [
    [ipAddresses, ipAddresses.ip],
    [ipHostnameEnrichments, ipHostnameEnrichments.ip],
    [ipRdnsChanges, ipRdnsChanges.ip],
    [sourceReviews, sourceReviews.ip],
    [forensicReports, forensicReports.sourceIp],
  ] as const
  const stored = new Set(
    columns.flatMap(([table, column]) =>
      tx
        .selectDistinct({ ip: column })
        .from(table)
        .where(like(column, '%:%'))
        .all()
        .map(({ ip }) => ip ?? ''),
    ),
  )
  return [...stored]
    .map((from) => ({ from, to: normalizeIp(from) }))
    .filter(({ from, to }) => from !== to)
}
