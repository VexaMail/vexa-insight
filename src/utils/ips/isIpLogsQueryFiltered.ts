import { ipLogsQueryDefaults } from '@/constants/ips'
import type { IpLogsQuery } from '@/types/ips'

/** Whether a query leaves events out; the order alone does not. */
export function isIpLogsQueryFiltered(query: IpLogsQuery): boolean {
  return (
    query.search !== ipLogsQueryDefaults.search ||
    query.disposition !== ipLogsQueryDefaults.disposition ||
    query.spfResult !== ipLogsQueryDefaults.spfResult ||
    query.dkimResult !== ipLogsQueryDefaults.dkimResult
  )
}
