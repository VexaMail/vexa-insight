import type { IpDateRange } from '@/types/filters'
import type { IpEventFilter, IpLogsQuery } from '@/types/ips'

export type GetIpLogsParams = {
  readonly ip: string
  readonly dateRange?: IpDateRange | undefined
  readonly limit?: number | undefined
  readonly offset?: number | undefined
  /** Keeps the events with this DMARC outcome; all of them by default. */
  readonly outcome?: IpEventFilter | undefined
  readonly query?: IpLogsQuery | undefined
}
