import type { DomainScore, InheritedDmarc } from '@/types/diagnostics'

export type DomainDnsTabProps = {
  readonly domainName: string
  readonly score: DomainScore
  /** The live `_dmarc` TXT record, null when none is published. */
  readonly dmarcRecord: string | null
  /** The parent's record that covers the domain when it has none. */
  readonly dmarcInherited?: InheritedDmarc | null | undefined
}
