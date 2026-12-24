import type { SearchParamsRecord, SourceCause } from '@/types/ips'

export type IpsExportMenuProps = {
  readonly searchParams: SearchParamsRecord
  readonly cause: SourceCause | null
}
