import { withApiAuth } from '@/services/api'
import { listMatchingReports } from '@/services/reports'
import { tableResponse } from '@/utils/api'
import { reportsCsv } from '@/utils/csv'
import {
  dateRangeQuerySchema,
  nonEmptyTextQuerySchema,
  reportsListQuerySchema,
} from '@/validators/query'

/** Every report the list filters match, unpaged, as JSON or `?format=csv`. */
export const GET = withApiAuth(async (request) => {
  const { searchParams } = new URL(request.url)
  const query = Object.fromEntries(searchParams)
  const reports = await listMatchingReports({
    ...dateRangeQuerySchema.parse(query),
    ...reportsListQuerySchema.parse(query),
    org: nonEmptyTextQuerySchema.parse(searchParams.get('org')),
    domain: nonEmptyTextQuerySchema.parse(searchParams.get('domain')),
  })
  return tableResponse(request, reports, reportsCsv, 'dmarc-reports')
})
