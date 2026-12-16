import type { IpRdnsChange, RdnsCheckState } from '@/types/ip-rdns'

/**
 * The change between two completed reverse DNS checks, or null when nothing
 * changed or there is no earlier completed check to compare with.
 */
export function detectRdnsChange(
  previous: RdnsCheckState | null,
  current: RdnsCheckState,
): Omit<IpRdnsChange, 'observedAt'> | null {
  if (!previous) return null
  if (
    previous.hostname === current.hostname &&
    previous.fcrdnsStatus === current.fcrdnsStatus
  ) {
    return null
  }
  return {
    previousHostname: previous.hostname,
    hostname: current.hostname,
    previousFcrdnsStatus: previous.fcrdnsStatus,
    fcrdnsStatus: current.fcrdnsStatus,
  }
}
