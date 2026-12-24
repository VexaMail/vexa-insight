import type { SearchParamsRecord } from '@/types/ips'

export type IpsSearchAllProps = {
  /** What the sources were searched for; empty when they were not. */
  readonly search: string
  /** Sources that match the page's filters, in the table or not. */
  readonly matching: number
  readonly searchParams: SearchParamsRecord
}
