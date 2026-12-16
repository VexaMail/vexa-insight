import { getDb, ipRdnsChanges } from '@/lib/db'
import type { IpRdnsChange } from '@/types/ip-rdns'
import { desc, eq } from 'drizzle-orm'

/** The stored reverse DNS changes of an address, newest first. */
export async function listIpRdnsChanges(
  ip: string,
  limit = 50,
): Promise<IpRdnsChange[]> {
  return getDb()
    .select({
      previousHostname: ipRdnsChanges.previousHostname,
      hostname: ipRdnsChanges.hostname,
      previousFcrdnsStatus: ipRdnsChanges.previousFcrdnsStatus,
      fcrdnsStatus: ipRdnsChanges.fcrdnsStatus,
      observedAt: ipRdnsChanges.observedAt,
    })
    .from(ipRdnsChanges)
    .where(eq(ipRdnsChanges.ip, ip))
    .orderBy(desc(ipRdnsChanges.observedAt), desc(ipRdnsChanges.id))
    .limit(limit)
}
