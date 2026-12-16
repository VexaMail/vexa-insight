import { getAllowedDomainNames } from '@/services/auth'
import {
  getIpHostnameEnrichment,
  listIpRdnsChanges,
} from '@/services/ip-hostname'
import { listSourceReviews } from '@/services/source-reviews'
import type { IpDetailExtras, IpDetailExtrasParams } from '@/types/ips'
import { getIpDailyTrend } from './getIpDailyTrend'
import { getIpRawRecords } from './getIpRawRecords'

/**
 * The operator's verdicts the caller may see, the daily series of the KPI
 * sparklines, the stored reverse DNS check with its change history and, for
 * the raw data tab only, the parsed report records.
 */
export async function getIpDetailExtras({
  ip,
  dateRange,
  rawReportIds,
}: IpDetailExtrasParams): Promise<IpDetailExtras> {
  const [allowed, reviews, daily, rawRecords, rdns, rdnsChanges] =
    await Promise.all([
      getAllowedDomainNames(),
      listSourceReviews({ ip }),
      getIpDailyTrend(ip, dateRange),
      rawReportIds ? getIpRawRecords(ip, rawReportIds) : null,
      getIpHostnameEnrichment(ip),
      listIpRdnsChanges(ip),
    ])
  return {
    reviews: reviews.filter(
      (review) => allowed === null || allowed.has(review.domainName),
    ),
    daily,
    rawRecords,
    rdns,
    rdnsChanges,
  }
}
