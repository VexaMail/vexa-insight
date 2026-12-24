import {
  answerPublicCheck,
  getPublicDomainReport,
  normalizePublicDomain,
  refusePublicCheck,
} from '@/services/public-check'
import { normalizePublicDkimLabel } from '@/validators/public-check'
import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'

export async function GET(request: NextRequest): Promise<NextResponse> {
  const domain = normalizePublicDomain(
    request.nextUrl.searchParams.get('domain') ?? '',
  )
  const selector = normalizePublicDkimLabel(
    request.nextUrl.searchParams.get('selector') ?? '',
  )
  if (selector === null)
    return NextResponse.json(
      { error: 'Enter a valid DKIM selector, such as google or selector1.' },
      { status: 400 },
    )
  if (!domain)
    return NextResponse.json(
      {
        error:
          'Enter a public domain, such as example.com, without a URL or email address.',
      },
      { status: 400 },
    )
  return (
    refusePublicCheck(request.headers) ??
    answerPublicCheck(async () =>
      getPublicDomainReport(domain, selector || undefined),
    )
  )
}
