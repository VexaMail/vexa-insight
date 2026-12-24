import type { DomainSummary } from '@/types/reports'
import type { NextRequest, NextResponse } from 'next/server'

/** Handler of a domain route, called once the caller may see the domain. */
export type VisibleDomainHandler = (
  request: NextRequest,
  domain: DomainSummary,
) => NextResponse | Promise<NextResponse>
