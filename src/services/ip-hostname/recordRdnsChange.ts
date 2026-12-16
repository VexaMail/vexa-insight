import { ipRdnsChanges } from '@/lib/db'
import type { IpRdnsChange } from '@/types/ip-rdns'
import type { ReportTransaction } from '@/types/reports'

/** Appends one reverse DNS change of an address to its history. */
export function recordRdnsChange(
  tx: ReportTransaction,
  ip: string,
  change: IpRdnsChange,
): void {
  tx.insert(ipRdnsChanges)
    .values({ ip, ...change })
    .run()
}
