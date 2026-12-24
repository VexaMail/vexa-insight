import { listVisibleAlertFirings } from '@/services/alerts'
import { withApiAuth } from '@/services/api'
import { requirePermission } from '@/services/auth'
import type { IdRouteParams } from '@/types/api'
import { parseIdParam } from '@/utils/api'
import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'

/** The latest firings of one alert rule, newest first. */
export const GET = withApiAuth(
  async (
    _request: NextRequest,
    { params }: IdRouteParams,
  ): Promise<NextResponse> => {
    const denied = await requirePermission('settings:read')
    if (denied) return denied
    const id = parseIdParam((await params).id)
    const data = id === null ? null : await listVisibleAlertFirings(id)
    if (data === null) {
      return NextResponse.json(
        { error: { code: 'NOT_FOUND', message: 'Alert rule not found' } },
        { status: 404 },
      )
    }
    return NextResponse.json({ data })
  },
)
