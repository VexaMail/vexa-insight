import { trackedRecordHostPrefixes } from '@/constants/dns-history'

/**
 * True when the lookup behind a tracked record failed, so its value says
 * nothing. Any failed DKIM lookup makes every selector unknown, because one of
 * them is the probe that tells a catch-all record from a configured key.
 */
export function isTrackedRecordUnknown(
  recordKind: string,
  domainName: string,
  failedHosts: readonly string[],
): boolean {
  if (recordKind.startsWith('dkim:')) {
    return failedHosts.some((host) =>
      host.endsWith(`._domainkey.${domainName}`),
    )
  }
  const prefix = trackedRecordHostPrefixes[recordKind]
  return prefix !== undefined && failedHosts.includes(`${prefix}${domainName}`)
}
