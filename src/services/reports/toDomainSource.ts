import type { DomainSource } from '@/types/reports'
import type { SenderIdentity } from '@/types/senders'
import { regionNames } from './regionNames'

/** Maps one aggregated source row to a DomainSource, with the sender it was given. */
export function toDomainSource(
  row: {
    ip: string
    countryCode: string | null
    count: number
    hostname: string | null
  },
  sender: SenderIdentity | null,
): DomainSource {
  let countryName: string | undefined
  if (row.countryCode) {
    try {
      countryName = regionNames.of(row.countryCode)
    } catch {
      countryName = row.countryCode
    }
  }
  return {
    sourceIp: row.ip,
    count: row.count,
    countryCode: row.countryCode ?? undefined,
    countryName,
    hostname: row.hostname ?? undefined,
    sender: sender ?? undefined,
  }
}
