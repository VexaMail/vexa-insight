import type { PublicCheckError } from '@/types/public-check'
import { NextResponse } from 'next/server'

/** Turns a lookup into its response: the report, or that it cannot run now. */
export async function answerPublicCheck<Report extends object>(
  lookUp: () => Promise<Report | null>,
): Promise<NextResponse<Report | PublicCheckError>> {
  try {
    const report = await lookUp()
    if (!report)
      return NextResponse.json(
        { error: 'The checker is busy. Please try again shortly.' },
        { status: 503, headers: { 'Retry-After': '10' } },
      )
    return NextResponse.json(report, {
      headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' },
    })
  } catch {
    return NextResponse.json(
      { error: 'The DNS check could not finish. Please try again shortly.' },
      { status: 503 },
    )
  }
}
