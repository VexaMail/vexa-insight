import { withApiAuth } from '@/services/api'
import { requirePermission } from '@/services/auth'
import { getIpHostnameEnrichment } from '@/services/ip-hostname'
import { getIpDetail } from '@/services/reports'
import type { IpRouteParams } from '@/types/api'
import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'

/**
 * The stored hostname lookup of a source in the caller's reports. Any other
 * address gets the same answer as one without a lookup.
 */
export const GET = withApiAuth(
  async (
    _request: NextRequest,
    { params }: IpRouteParams,
  ): Promise<NextResponse> => {
    const denied = await requirePermission('reports:read')
    if (denied) return denied
    const { ip } = await params

    try {
      const source = await getIpDetail(ip)
      const record = source && (await getIpHostnameEnrichment(ip))

      if (!record) {
        return NextResponse.json(
          { ip, hostname: null, lookupStatus: 'not_found_in_db' },
          { status: 200 },
        )
      }

      return NextResponse.json(record, { status: 200 })
    } catch {
      return NextResponse.json(
        { error: 'Failed to fetch hostname enrichment details' },
        { status: 500 },
      )
    }
  },
)
