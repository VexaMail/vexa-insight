import type { Metadata } from 'next'

import { DateRangeFilter } from '@/components/filters'
import {
  ReportsGroupPanel,
  ReportsKpiStrip,
  ReportsListPanel,
} from '@/components/reports'
import { PageContainer, PageHeader } from '@/components/shell'
import { TabNav } from '@/components/ui'
import { parseDateRangeParams } from '@/lib/utils'
import {
  getPreviousReportsWindowSummary,
  getReportsGroups,
  getReportsWindowSummary,
  getReportsWindowTrends,
} from '@/services/reports'
import {
  buildReportsViewTabs,
  describeReportsFilter,
  describeReportsWindow,
  parseReportsView,
  parseReportsWindowFilter,
} from '@/utils/reports'
import type { PageProps } from './PageProps'

export const metadata: Metadata = {
  title: 'Reports',
  description: 'DMARC Reports',
}

export const dynamic = 'force-dynamic'

export default async function ReportsPage(props: PageProps) {
  const unresolvedParams = await props.searchParams
  const { days, fromDate, toDate } = parseDateRangeParams(unresolvedParams)
  const filter = parseReportsWindowFilter(unresolvedParams)
  const view = parseReportsView(unresolvedParams['view'])
  const [summary, previous, trends, groups] = await Promise.all([
    getReportsWindowSummary(filter),
    getPreviousReportsWindowSummary(filter),
    getReportsWindowTrends(filter),
    view === 'list' ? [] : getReportsGroups(filter, view),
  ])
  const windowLabel = describeReportsWindow(days, fromDate, toDate)

  return (
    <PageContainer className="space-y-6">
      <PageHeader
        title="Reports"
        description="Aggregate reports received from receivers. Each one is evidence for a domain: who sent as it, and whether SPF or DKIM aligned."
        period={
          <DateRangeFilter
            currentDays={days}
            from={fromDate}
            to={toDate}
            basePath="/reports"
          />
        }
      />

      <ReportsKpiStrip
        summary={summary}
        previous={previous}
        trends={trends}
        windowLabel={windowLabel}
      />

      <TabNav
        label="Report views"
        active={view}
        items={buildReportsViewTabs(unresolvedParams)}
      />
      {view === 'list' ? (
        <ReportsListPanel windowLabel={windowLabel} />
      ) : (
        <ReportsGroupPanel
          group={view}
          rows={groups}
          windowLabel={describeReportsFilter(windowLabel, filter)}
          searchParams={unresolvedParams}
        />
      )}
    </PageContainer>
  )
}
