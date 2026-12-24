import { getDb, sndsIpData } from '@/lib/db'
import { getAllowedDomainIds } from '@/services/auth'
import type { SndsLatestIpRow } from '@/types/snds'
import { isSndsRateUpperBound } from '@/utils/snds'
import { desc, eq } from 'drizzle-orm'
import { sndsLatestIpColumns } from './sndsLatestIpColumns'

/**
 * The newest stored SNDS day of one IP, at most one row. It counts the mail of
 * every domain, so a user restricted to some gets none.
 */
export async function getSndsRowsForIp(ip: string): Promise<SndsLatestIpRow[]> {
  if ((await getAllowedDomainIds()) !== null) return []
  return getDb()
    .select(sndsLatestIpColumns)
    .from(sndsIpData)
    .where(eq(sndsIpData.ip, ip))
    .orderBy(desc(sndsIpData.reportDate))
    .limit(1)
    .all()
    .map(({ raw, ...row }) => ({
      ...row,
      complaintRateIsUpperBound: isSndsRateUpperBound(raw),
    }))
}
