import { withApiAuth } from '@/services/api'
import { requirePermission } from '@/services/auth'
import { getConfig } from '@/services/config'
import { resolveAndPersist } from '@/services/ip-hostname'
import { getIpDetail } from '@/services/reports'
import type { IpRouteParams } from '@/types/api'
import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'

export const POST = withApiAuth(
  async (
    _request: NextRequest,
    { params }: IpRouteParams,
  ): Promise<NextResponse> => {
    const denied = await requirePermission('reports:read')
    if (denied) return denied
    const { ip } = await params
    const config = getConfig()

    if (!config.ipHostnameManualRefreshEnabled) {
      return NextResponse.json(
        { error: 'Manual refresh is disabled' },
        { status: 403 },
      )
    }

    if (!(await getIpDetail(ip))) {
      return NextResponse.json({ error: 'IP not found' }, { status: 404 })
    }

    try {
      // Await inline instead of fire-and-forget to return immediate status unless you prefer 202 Accepted.
      // In this specific flow, since it is a user action on an ip, waiting ~1-2 seconds is acceptable.
      const payload = await resolveAndPersist(ip, true, 'user')

      return NextResponse.json(payload, { status: 200 })
    } catch (error: unknown) {
      console.error('[ips:hostname] Unexpected error:', error)
      return NextResponse.json(
        { error: 'Failed to refresh hostname' },
        { status: 500 },
      )
    }
  },
)
