import type { IpRawRecord } from '@/types/ip-detail'
import type { IpHostnameEnrichmentDetail, IpRdnsChange } from '@/types/ip-rdns'
import type { SourceReview } from '@/types/source-reviews'
import type { IpDailyPoint } from './IpDailyPoint'

/** What a source page loads besides the report aggregates. */
export type IpDetailExtras = {
  readonly reviews: readonly SourceReview[]
  readonly daily: readonly IpDailyPoint[]
  readonly rawRecords: readonly IpRawRecord[] | null
  /** The stored reverse DNS check; null before the first lookup. */
  readonly rdns: IpHostnameEnrichmentDetail | null
  readonly rdnsChanges: readonly IpRdnsChange[]
}
