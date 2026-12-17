import { getCallerRateLimitKey, withApiAuth } from '@/services/api'
import { requirePermission } from '@/services/auth'
import { parseDmarcFile } from '@/services/dmarc'

import { checkRateLimit } from '@/utils/rateLimit'
import { parseTlsReportFileToResult } from '@/utils/tlsrpt'
import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'
import { ingestUploadedDmarcReport } from './ingestUploadedDmarcReport'
import { ingestUploadedTlsReport } from './ingestUploadedTlsReport'
import { readUploadedReportFile } from './readUploadedReportFile'
import { rejectForeignDomains } from './rejectForeignDomains'
import { uploadBadRequest } from './uploadBadRequest'
import { UPLOAD_LIMIT } from './uploadLimit'
import { UPLOAD_WINDOW_MS } from './uploadWindowMs'

export const POST = withApiAuth(
  async (request: NextRequest): Promise<NextResponse> => {
    const denied = await requirePermission('reports:write')
    if (denied) return denied
    const key = `upload:${await getCallerRateLimitKey(request)}`
    if (!checkRateLimit(key, UPLOAD_LIMIT, UPLOAD_WINDOW_MS)) {
      return NextResponse.json(
        {
          error: { code: 'TOO_MANY_REQUESTS', message: 'Rate limit exceeded' },
        },
        { status: 429 },
      )
    }
    const upload = await readUploadedReportFile(request)
    if (!upload.ok) return upload.response
    const tlsReport = parseTlsReportFileToResult(upload.buffer)
    if (tlsReport !== null) {
      const foreign = await rejectForeignDomains(
        tlsReport.policies.map((p) => p.policyDomain),
      )
      return foreign ?? ingestUploadedTlsReport(tlsReport)
    }
    let parseResult
    try {
      parseResult = await parseDmarcFile(upload.buffer, upload.name)
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err)
      return uploadBadRequest(`Parse failed: ${message}`)
    }
    const foreign = await rejectForeignDomains([parseResult.domain])
    return foreign ?? ingestUploadedDmarcReport(parseResult)
  },
)
