import { FCRDNS_CHANGE_LABELS } from '@/constants/ips'
import type { IpRdnsChange } from '@/types/ip-rdns'

/** What changed between two reverse DNS checks, one sentence per field. */
export function describeRdnsChange(change: IpRdnsChange): string[] {
  const lines: string[] = []
  if (change.previousHostname !== change.hostname) {
    lines.push(
      `PTR changed from ${change.previousHostname ?? 'none'} to ${change.hostname ?? 'none'}`,
    )
  }
  if (change.previousFcrdnsStatus !== change.fcrdnsStatus) {
    const previous = change.previousFcrdnsStatus
      ? FCRDNS_CHANGE_LABELS[change.previousFcrdnsStatus]
      : 'unknown'
    lines.push(
      `Forward confirmation changed from ${previous} to ${FCRDNS_CHANGE_LABELS[change.fcrdnsStatus]}`,
    )
  }
  return lines
}
