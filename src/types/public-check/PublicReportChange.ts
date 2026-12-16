import type { PublicCheck } from './PublicCheck'

export type PublicReportChange = {
  name: string
  statusBefore: PublicCheck['status'] | null
  statusAfter: PublicCheck['status'] | null
  dnsUnavailableBefore: boolean
  dnsUnavailableAfter: boolean
  summaryChanged: boolean
  added: string[]
  removed: string[]
}
