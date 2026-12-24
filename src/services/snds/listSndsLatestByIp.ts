import { getDb, sndsIpData } from '@/lib/db'
import type { SndsLatestIpRow } from '@/types/snds'
import { isSndsRateUpperBound } from '@/utils/snds'
import { desc } from 'drizzle-orm'
import { sndsLatestIpColumns } from './sndsLatestIpColumns'

/** The newest stored SNDS day for every IP, busiest first. */
export function listSndsLatestByIp(): SndsLatestIpRow[] {
  const rows = getDb()
    .select(sndsLatestIpColumns)
    .from(sndsIpData)
    .orderBy(desc(sndsIpData.reportDate))
    .all()
  const latest = new Map<string, SndsLatestIpRow>()
  for (const { raw, ...row } of rows) {
    if (latest.has(row.ip)) continue
    latest.set(row.ip, {
      ...row,
      complaintRateIsUpperBound: isSndsRateUpperBound(raw),
    })
  }
  return [...latest.values()].sort(
    (a, b) => (b.messageRecipients ?? 0) - (a.messageRecipients ?? 0),
  )
}
