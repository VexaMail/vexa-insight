import { withVisibleDomain } from '@/services/api'
import { getForensicReportsForDomain } from '@/services/forensic'
import { tableResponse } from '@/utils/api'
import { forensicReportsCsv } from '@/utils/csv'

/** Every DMARC failure report about the domain, as JSON or `?format=csv`. */
export const GET = withVisibleDomain((request, { domainName }) =>
  tableResponse(
    request,
    getForensicReportsForDomain(domainName),
    forensicReportsCsv,
    `${domainName}-failure-reports`,
  ),
)
