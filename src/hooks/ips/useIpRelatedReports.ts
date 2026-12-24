import { fetchMoreIpReports } from '@/actions/fetchMoreIpReports'
import { ipReportsPageSize } from '@/constants/ips'
import type { IpRelatedReportRow } from '@/types/IpRelatedReportRow'
import type { IpDateRange } from '@/types/filters'
import { ipSectionFilterKey } from '@/utils/ips'
import { useIpSectionList } from './useIpSectionList'

export function useIpRelatedReports({
  initialReports,
  ip,
  dateRange,
}: {
  initialReports: IpRelatedReportRow[]
  ip: string
  dateRange: IpDateRange
}) {
  const { rows, ...rest } = useIpSectionList({
    initialRows: initialReports,
    filterKey: ipSectionFilterKey(ip, dateRange),
    pageSize: ipReportsPageSize,
    defaultQuery: null,
    keyOf: (row) => row.id,
    fetchPage: async (offset) => fetchMoreIpReports(ip, offset, dateRange),
  })

  return { reports: rows, ...rest }
}
