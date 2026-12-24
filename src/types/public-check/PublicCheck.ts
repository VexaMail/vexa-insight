import type { PublicDkimKey } from './PublicDkimKey'

export type PublicCheck = {
  name: string
  status: 'pass' | 'attention' | 'unknown' | 'info'
  dnsUnavailable?: boolean
  points?: number | null
  summary: string
  recommendation: string
  records: string[]
  /** DKIM only: one entry per selector that publishes a key. */
  dkimKeys?: PublicDkimKey[]
}
