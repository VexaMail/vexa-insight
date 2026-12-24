'use client'

import { useReportsTable } from '../../hooks/reports/useReportsTable'
import { ReportsCardList } from './ReportsCardList'
import { ReportsDataTable } from './ReportsDataTable'
import { ReportsTableEmpty } from './ReportsTableEmpty'
import { ReportsTableLoading } from './ReportsTableLoading'
import { ReportsTablePagination } from './ReportsTablePagination'
import type { ReportsTableProps } from './ReportsTableProps'
import { ReportsTableToolbar } from './ReportsTableToolbar'

export default function ReportsTable({
  domainId,
  domainName,
}: ReportsTableProps = {}) {
  const { state, dispatch, orgOptions, domainOptions, updateUrlParams } =
    useReportsTable({ domainId: domainId })

  const { data, loading, search, filterOrg, filterDomain, sortKey, sortDir } =
    state

  if (loading && data == null) return <ReportsTableLoading />
  // Filters that match nothing keep the toolbar, so they can be changed; so
  // does the reload after one is cleared.
  const isFiltered = loading || !!(search || filterOrg || filterDomain)
  if (data == null || (data.items.length === 0 && !isFiltered)) {
    return <ReportsTableEmpty />
  }

  return (
    <div className="animate-in fade-in slide-in-from-bottom-2 space-y-4 duration-500">
      <ReportsTableToolbar
        search={search}
        filterOrg={filterOrg}
        filterDomain={filterDomain}
        orgOptions={orgOptions}
        domainOptions={domainOptions}
        showDomainFilter={!domainId}
        domainName={domainName}
        dispatch={dispatch}
        updateUrlParams={updateUrlParams}
      />

      <ReportsDataTable
        dispatch={dispatch}
        sortKey={sortKey}
        sortDir={sortDir}
        filtered={data.items}
        domainName={domainName}
        loading={loading}
      />

      <ReportsCardList rows={data.items} domainName={domainName} />

      <ReportsTablePagination data={data} dispatch={dispatch} />
    </div>
  )
}
