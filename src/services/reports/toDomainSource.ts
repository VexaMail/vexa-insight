import type { DomainSource, DomainSourceRow } from '@/types/reports'
import type { SenderIdentity } from '@/types/senders'
import { regionName } from './regionName'

/** Maps one aggregated source row to a DomainSource, with the sender it was given. */
export function toDomainSource(
  row: DomainSourceRow,
  sender: SenderIdentity | null,
): DomainSource {
  return {
    sourceIp: row.ip,
    count: row.count,
    countryCode: row.countryCode ?? undefined,
    countryName: regionName(row.countryCode),
    hostname: row.hostname ?? undefined,
    sender: sender ?? undefined,
  }
}
