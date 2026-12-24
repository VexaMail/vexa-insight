import type { ReportsDomainFilterProps } from './ReportsDomainFilterProps'
import { ReportsFilterSelect } from './ReportsFilterSelect'

/** Keeps the reports of one domain, and the choice in the address bar. */
export function ReportsDomainFilter({
  value,
  options,
  dispatch,
  updateUrlParams,
}: Readonly<ReportsDomainFilterProps>) {
  return (
    <ReportsFilterSelect
      label="All Domains"
      value={value}
      options={options}
      onChange={(domain) => {
        dispatch({ type: 'SET_FILTER_DOMAIN', payload: domain })
        updateUrlParams('domain', domain)
      }}
    />
  )
}
