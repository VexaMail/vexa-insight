import type { PublicReportChange } from '../../types/public-check/PublicReportChange'

export function isUnchangedPublicCheck(change: PublicReportChange): boolean {
  return (
    change.statusBefore === change.statusAfter &&
    change.dnsUnavailableBefore === change.dnsUnavailableAfter &&
    !change.summaryChanged &&
    change.added.length + change.removed.length === 0
  )
}
