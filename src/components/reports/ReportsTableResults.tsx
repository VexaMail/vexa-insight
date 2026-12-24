import { ReportsCardList } from './ReportsCardList'
import { ReportsDataTable } from './ReportsDataTable'
import { ReportsTablePagination } from './ReportsTablePagination'
import type { ReportsTableResultsProps } from './ReportsTableResultsProps'

/** One loaded page of reports, as a grid or as cards, with its pager. */
export function ReportsTableResults({
  data,
  state,
  dispatch,
  domainName,
}: Readonly<ReportsTableResultsProps>) {
  return (
    <>
      <ReportsDataTable
        dispatch={dispatch}
        sortKey={state.sortKey}
        sortDir={state.sortDir}
        filtered={data.items}
        domainName={domainName}
        loading={state.loading}
      />
      <ReportsCardList rows={data.items} domainName={domainName} />
      <ReportsTablePagination data={data} dispatch={dispatch} />
    </>
  )
}
