import { withApiAuth } from '@/services/api'
import { requirePermission } from '@/services/auth'
import { listWebhookDeliveries } from '@/services/notifications'
import type { IdRouteParams } from '@/types/api'
import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'

/** The latest deliveries of one webhook endpoint, newest first. */
export const GET = withApiAuth(
  async (
    _request: NextRequest,
    { params }: IdRouteParams,
  ): Promise<NextResponse> => {
    const denied = await requirePermission('settings:read')
    if (denied) return denied
    const { id } = await params
    const numericId = Number.parseInt(id, 10)
    if (!Number.isFinite(numericId)) {
      return NextResponse.json(
        { error: { code: 'INVALID_ID', message: 'id must be numeric' } },
        { status: 400 },
      )
    }
    const data = listWebhookDeliveries(numericId)
    if (data === null) {
      return NextResponse.json(
        { error: { code: 'NOT_FOUND', message: 'No endpoint with this id' } },
        { status: 404 },
      )
    }
    return NextResponse.json({ data })
  },
)
