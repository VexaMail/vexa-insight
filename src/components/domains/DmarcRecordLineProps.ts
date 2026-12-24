import type { InheritedDmarc } from '@/types/diagnostics'

export type DmarcRecordLineProps = {
  readonly domainName: string
  /** The live `_dmarc` TXT record, null when none is published. */
  readonly record: string | null
  /** The parent's record that covers the domain when it has none. */
  readonly inherited?: InheritedDmarc | null | undefined
}
