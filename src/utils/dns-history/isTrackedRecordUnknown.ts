import { wildcardDkimProbePrefix } from '@/constants/diagnostics'
import { trackedRecordHostPrefixes } from '@/constants/dns-history'
import type { DnsRecordChange } from '@/types/dns-history'

/**
 * True when a failed lookup explains the change, so it says nothing about the
 * record. A value that did arrive is always real, except for DKIM when the
 * probe that tells a catch-all record from a configured key got no answer.
 */
export function isTrackedRecordUnknown(
  { recordKind, current }: Pick<DnsRecordChange, 'current' | 'recordKind'>,
  domainName: string,
  failedHosts: readonly string[],
): boolean {
  if (recordKind.startsWith('dkim:')) {
    const zone = `._domainkey.${domainName}`
    const selectorHost = `${recordKind.slice('dkim:'.length)}${zone}`
    return failedHosts.some(
      (host) =>
        host === selectorHost ||
        (host.startsWith(wildcardDkimProbePrefix) && host.endsWith(zone)),
    )
  }
  const prefix = trackedRecordHostPrefixes[recordKind]
  return (
    current === null &&
    prefix !== undefined &&
    failedHosts.includes(`${prefix}${domainName}`)
  )
}
