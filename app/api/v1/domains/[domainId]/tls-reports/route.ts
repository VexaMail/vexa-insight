import { withVisibleDomain } from '@/services/api'
import { getTlsReportRows } from '@/services/tlsrpt'
import { tableResponse } from '@/utils/api'
import { tlsReportsCsv } from '@/utils/csv'

/** Every TLS report about the domain, as JSON or `?format=csv`. */
export const GET = withVisibleDomain((request, { domainName }) =>
  tableResponse(
    request,
    getTlsReportRows(domainName),
    tlsReportsCsv,
    `${domainName}-tls-reports`,
  ),
)
