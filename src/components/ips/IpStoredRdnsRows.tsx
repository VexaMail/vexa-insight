import type { IpStoredRdnsRowsProps } from '@/types/ip-rdns'
import { toUnixSeconds } from '@/utils/dates'
import { formatRelativeDate } from '@/utils/format'
import { describeStoredFcrdns } from '@/utils/ips'
import { IpInfoRow } from './IpInfoRow'

/**
 * The forward confirmation of the stored PTR, when the reverse and forward
 * answers were last both obtained, and the resolver error of the latest
 * attempt when it failed and the values above are older.
 */
export function IpStoredRdnsRows({ rdns }: Readonly<IpStoredRdnsRowsProps>) {
  const checked = rdns?.fcrdnsCheckedAt
    ? formatRelativeDate(toUnixSeconds(rdns.fcrdnsCheckedAt))
    : null
  return (
    <>
      <IpInfoRow label="Forward-confirmed">
        <span className="truncate">{describeStoredFcrdns(rdns)}</span>
      </IpInfoRow>
      <IpInfoRow label="Last successful check">
        <span title={checked?.absolute}>{checked?.relative ?? 'Never'}</span>
      </IpInfoRow>
      {rdns?.lookupStatus === 'failed' ? (
        <IpInfoRow label="Latest attempt">
          <span className="text-warning truncate" title={rdns.error ?? ''}>
            Failed: {rdns.error ?? 'resolver error'}
          </span>
        </IpInfoRow>
      ) : null}
    </>
  )
}
