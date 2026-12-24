import { IP_OVERVIEW_TIMELINE_SIZE } from '@/constants/ips'
import { getSenderClassifier } from '@/services/senders'
import type { IpDateRange } from '@/types/filters'
import type { IpEventFilter } from '@/types/ips'
import { getIpDetail } from './getIpDetail'
import { getIpDkimSignatures } from './getIpDkimSignatures'
import { getIpDomains } from './getIpDomains'
import { getIpLogs } from './getIpLogs'
import { getIpReports } from './getIpReports'
import type { IpDetailPageData } from './IpDetailPageData'
import { settledOrNull } from './settledOrNull'

export async function getIpDetailPageData(
  ip: string,
  dateRange: IpDateRange,
  eventFilter: IpEventFilter,
): Promise<IpDetailPageData> {
  const [
    summaryResult,
    domainsResult,
    reportsResult,
    logsResult,
    latestResult,
    dkimResult,
    classifierResult,
  ] = await Promise.allSettled([
    getIpDetail(ip, dateRange),
    getIpDomains({ ip, dateRange }),
    getIpReports(ip, dateRange),
    getIpLogs({ ip, dateRange }),
    getIpLogs({
      ip,
      dateRange,
      outcome: eventFilter,
      limit: IP_OVERVIEW_TIMELINE_SIZE,
    }),
    getIpDkimSignatures(ip, dateRange),
    getSenderClassifier(),
  ])

  const data = settledOrNull(summaryResult, 'summary')
  const domains = settledOrNull(domainsResult, 'domains')
  const reports = settledOrNull(reportsResult, 'reports')
  const logs = settledOrNull(logsResult, 'logs')
  const latestEvents = settledOrNull(latestResult, 'latest events')
  const dkimSignatures = settledOrNull(dkimResult, 'DKIM signatures') ?? []

  const nameSender = settledOrNull(classifierResult, 'sender names')
  const sender =
    data && nameSender
      ? nameSender({
          ip,
          hostname: data.hostname,
          dkimDomains: dkimSignatures.map((sig) => sig.domain),
        })
      : null

  return { data, domains, reports, logs, latestEvents, dkimSignatures, sender }
}
