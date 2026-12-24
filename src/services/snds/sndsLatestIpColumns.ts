import { sndsIpData } from '@/lib/db'

/** The columns behind an `SndsLatestIpRow`; `raw` tells if the rate is a limit. */
export const sndsLatestIpColumns = {
  ip: sndsIpData.ip,
  reportDate: sndsIpData.reportDate,
  filterResult: sndsIpData.filterResult,
  complaintRate: sndsIpData.complaintRate,
  trapHits: sndsIpData.trapHits,
  messageRecipients: sndsIpData.messageRecipients,
  raw: sndsIpData.raw,
}
