import type { PublicCheck } from '../../types/public-check/PublicCheck'
import type { PublicReportChange } from '../../types/public-check/PublicReportChange'
import { isUnchangedPublicCheck } from './isUnchangedPublicCheck'
import { missingPublicRecords } from './missingPublicRecords'
import { publicCheckStatus } from './publicCheckStatus'
import { publicSummaryChanged } from './publicSummaryChanged'

export function diffPublicCheck(
  name: string,
  was: PublicCheck | undefined,
  now: PublicCheck | undefined,
): PublicReportChange | null {
  const change: PublicReportChange = {
    name,
    statusBefore: publicCheckStatus(was),
    statusAfter: publicCheckStatus(now),
    dnsUnavailableBefore: was?.dnsUnavailable === true,
    dnsUnavailableAfter: now?.dnsUnavailable === true,
    summaryChanged: publicSummaryChanged(was, now),
    added: missingPublicRecords(now?.records, was?.records),
    removed: missingPublicRecords(was?.records, now?.records),
  }
  return isUnchangedPublicCheck(change) ? null : change
}
