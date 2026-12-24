import type { IpSourceRow } from '@/types/ips'

/** One source with a single message that passed, changed as the test needs. */
export function makeIpSourceRow(
  changes: Partial<IpSourceRow> = {},
): IpSourceRow {
  return {
    ip: '192.0.2.10',
    countryCode: null,
    hostname: null,
    hostnameLastLookupAt: null,
    totalMessages: 1,
    firstSeen: null,
    lastSeen: null,
    spfPassCount: 1,
    dkimPassCount: 1,
    fullyAlignedCount: 1,
    spfAuthPassCount: 1,
    spfUnalignedPassCount: 0,
    dkimAuthPassCount: 1,
    dkimUnalignedPassCount: 0,
    dmarcPassCount: 1,
    spfAuthPassRate: 100,
    dkimAuthPassRate: 100,
    dmarcPassRate: 100,
    spfPassRate: 100,
    dkimPassRate: 100,
    fullyAlignedRate: 100,
    dispositionNone: 1,
    dispositionQuarantine: 0,
    dispositionReject: 0,
    sender: null,
    cause: 'dmarc-pass',
    ...changes,
  }
}
