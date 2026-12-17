import { ingestParsedReport } from '@/services/reports'
import type { ParseResult } from '@/types/dmarc'
import { NextResponse } from 'next/server'

/** Stores an uploaded aggregate report and answers with what was ingested. */
export async function ingestUploadedDmarcReport(
  parseResult: ParseResult,
): Promise<NextResponse> {
  const ingestResult = await ingestParsedReport(parseResult)
  if (!ingestResult.ingested) {
    return NextResponse.json(
      {
        error: {
          code: 'CONFLICT',
          message: 'Report already exists (duplicate report_id)',
        },
      },
      { status: 409 },
    )
  }
  return NextResponse.json(
    {
      data: {
        reportId: ingestResult.rawReportId,
        domain: parseResult.domain,
        processedRecords: parseResult.events.length,
      },
    },
    { status: 201 },
  )
}
