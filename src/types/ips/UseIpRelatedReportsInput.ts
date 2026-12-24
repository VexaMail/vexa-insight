import type { IpRelatedReportRow } from '@/types/IpRelatedReportRow'
import type { IpDateRange } from '@/types/filters'

export type UseIpRelatedReportsInput = {
  initialReports: IpRelatedReportRow[]
  ip: string
  dateRange: IpDateRange
}
