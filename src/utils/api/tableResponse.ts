import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'

/**
 * Rows as `{ data }`, or as a CSV download named `name`.csv when the request
 * asks for `?format=csv`. The name can hold a domain taken from a report, so
 * only characters that are safe in the header are kept.
 */
export function tableResponse<Row>(
  request: NextRequest,
  rows: Row[],
  toCsvText: (rows: readonly Row[]) => string,
  name: string,
): NextResponse {
  if (new URL(request.url).searchParams.get('format') !== 'csv') {
    return NextResponse.json({ data: rows })
  }
  const filename = `${name.replaceAll(/[^\w.-]/g, '_')}.csv`
  return new NextResponse(toCsvText(rows), {
    headers: {
      'content-type': 'text/csv; charset=utf-8',
      'content-disposition': `attachment; filename="${filename}"`,
    },
  })
}
