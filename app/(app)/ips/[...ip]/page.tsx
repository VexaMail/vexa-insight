import {
  IpDateRangeAction,
  IpDetailView,
  SndsReputationCard,
} from '@/components/ips'
import { PageContainer } from '@/components/shell'
import { parseDateRangeParams } from '@/lib/utils'
import { getIssueActionAccess } from '@/services/dashboard'
import { getIpDetailExtras } from '@/services/ip-detail'
import { getIpDetailPageData } from '@/services/reports'
import { getSndsRowsForIp } from '@/services/snds'
import { buildIpDateRange } from '@/utils/dates'
import {
  buildIpDetailContext,
  parseIpDetailTab,
  parseIpEventFilter,
} from '@/utils/ips'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import type { PageProps } from './PageProps'

export const metadata: Metadata = {
  title: 'Sending Source Detail',
  description: 'Authentication health and activity for a single sending source',
}

export const dynamic = 'force-dynamic'

export default async function IpDetailPage(props: PageProps) {
  const params = await props.params
  const searchParams = await props.searchParams
  // catch-all gives ip as string[] — join preserves the single IP segment
  const rawIp = params.ip.join('/')
  const ip = decodeURIComponent(rawIp)
  const { days, fromDate, toDate } = parseDateRangeParams(searchParams)
  const dateRange = buildIpDateRange(days, fromDate, toDate)
  const tab = parseIpDetailTab(searchParams['tab'])
  const filter = parseIpEventFilter(searchParams['events'])
  const { data, ...loaded } = await getIpDetailPageData(ip, dateRange, filter)
  if (!data) return notFound()
  const extras = await getIpDetailExtras({
    ip,
    dateRange,
    rawReportIds:
      tab === 'raw' ? (loaded.reports ?? []).map((r) => r.id) : null,
  })

  const { canWrite } = await getIssueActionAccess()

  const basePath = `/ips/${rawIp}`
  const ctx = buildIpDetailContext({
    ip,
    basePath,
    searchParams,
    dateRange,
    data,
    canReview: canWrite,
    ...loaded,
    ...extras,
  })
  const sndsRows = await getSndsRowsForIp(ip)

  return (
    <PageContainer>
      <IpDetailView
        ctx={ctx}
        tab={tab}
        actions={
          <IpDateRangeAction
            days={days}
            basePath={basePath}
            from={fromDate}
            to={toDate}
          />
        }
      />
      {sndsRows.length > 0 ? (
        <SndsReputationCard rows={sndsRows} statusRows={[]} />
      ) : null}
    </PageContainer>
  )
}
