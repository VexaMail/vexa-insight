import type { IpSourceRow, SearchParamsRecord } from '@/types/ips'

export type IpsSourcesSectionProps = {
  /** Every source of the window and the chosen cause, busiest first. */
  readonly sources: IpSourceRow[]
  readonly searchParams: SearchParamsRecord
}
