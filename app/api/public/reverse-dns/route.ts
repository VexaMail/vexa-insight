import {
  answerPublicCheck,
  getPublicReverseDnsReport,
  normalizePublicAddress,
  refusePublicCheck,
} from '@/services/public-check'
import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'

export async function GET(request: NextRequest): Promise<NextResponse> {
  const address = normalizePublicAddress(
    request.nextUrl.searchParams.get('ip') ?? '',
  )
  if (!address)
    return NextResponse.json(
      { error: 'Enter a public IPv4 or IPv6 address.' },
      { status: 400 },
    )
  return (
    refusePublicCheck(request.headers) ??
    answerPublicCheck(async () => getPublicReverseDnsReport(address))
  )
}
