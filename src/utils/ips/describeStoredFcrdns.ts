import { RDNS_STATUS_LABELS } from '@/constants/ips'
import type { IpHostnameEnrichmentDetail } from '@/types/ip-rdns'

/** The stored forward confirmation of a source's PTR name, in a few words. */
export function describeStoredFcrdns(
  rdns: IpHostnameEnrichmentDetail | null,
): string {
  if (!rdns?.fcrdnsStatus) return 'Not checked yet'
  if (rdns.fcrdnsStatus === 'confirmed' && rdns.fcrdnsName) {
    return `Confirmed, ${rdns.fcrdnsName}`
  }
  return RDNS_STATUS_LABELS[rdns.fcrdnsStatus]
}
