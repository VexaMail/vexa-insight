import type { ReportsTableToolbarProps } from './ReportsTableToolbarProps'

export type ReportsDomainFilterProps = Pick<
  ReportsTableToolbarProps,
  'dispatch' | 'updateUrlParams'
> & {
  readonly value: string
  readonly options: string[]
}
