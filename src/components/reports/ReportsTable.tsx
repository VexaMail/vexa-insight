'use client'

import { InlineErrorBlock } from '@/components/ui'
import { isReportsListEmpty } from '@/utils/reports'
import { useReportsTable } from '../../hooks/reports/useReportsTable'
import { ReportsTableEmpty } from './ReportsTableEmpty'
import { ReportsTableLoading } from './ReportsTableLoading'
import type { ReportsTableProps } from './ReportsTableProps'
import { ReportsTableResults } from './ReportsTableResults'
import { ReportsTableToolbar } from './ReportsTableToolbar'

export default function ReportsTable({
  domainId,
  domainName,
}: ReportsTableProps = {}) {
  const table = useReportsTable({ domainId })
  const { state, dispatch } = table
  const { data, loading, hasFailed, search, filterOrg, filterDomain } = state

  if (loading && data == null && !hasFailed) return <ReportsTableLoading />
  if (isReportsListEmpty(state)) {
    return <ReportsTableEmpty isDated={table.isDated} />
  }

  return (
    <div className="animate-in fade-in slide-in-from-bottom-2 space-y-4 duration-500">
      <ReportsTableToolbar
        search={search}
        filterOrg={filterOrg}
        filterDomain={filterDomain}
        orgOptions={table.orgOptions}
        domainOptions={table.domainOptions}
        showDomainFilter={!domainId}
        domainName={domainName}
        dispatch={dispatch}
        updateUrlParams={table.updateUrlParams}
      />
      {data == null ? (
        <InlineErrorBlock>
          The reports could not be loaded. Reload the page to try again.
        </InlineErrorBlock>
      ) : (
        <ReportsTableResults
          data={data}
          state={state}
          dispatch={dispatch}
          domainName={domainName}
        />
      )}
    </div>
  )
}
