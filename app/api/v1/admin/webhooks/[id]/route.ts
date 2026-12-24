import { withApiAuth } from '@/services/api'
import { recordSessionAuditEvent, requirePermission } from '@/services/auth'
import {
  deleteWebhookEndpoint,
  dispatchWebhookEvent,
  updateWebhookEndpoint,
} from '@/services/notifications'
import type { IdRouteParams } from '@/types/api'
import { webhookEndpointUpdateSchema } from '@/validators/webhooks'
import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'
import { rejectUnstorableSecret } from '../rejectUnstorableSecret'

export const PATCH = withApiAuth(
  async (
    request: NextRequest,
    { params }: IdRouteParams,
  ): Promise<NextResponse> => {
    const denied = await requirePermission('settings:write')
    if (denied) return denied
    const { id } = await params
    const numericId = Number.parseInt(id, 10)
    if (!Number.isFinite(numericId)) {
      return NextResponse.json(
        { error: { code: 'INVALID_ID', message: 'id must be numeric' } },
        { status: 400 },
      )
    }
    let body: unknown
    try {
      body = await request.json()
    } catch {
      body = null
    }
    const parsed = webhookEndpointUpdateSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: {
            code: 'INVALID_INPUT',
            message:
              parsed.error.issues[0]?.message ?? 'Invalid webhook config',
          },
        },
        { status: 400 },
      )
    }
    const rejected = rejectUnstorableSecret(parsed.data.secret)
    if (rejected) return rejected
    updateWebhookEndpoint(numericId, parsed.data)
    await recordSessionAuditEvent({
      action: 'webhook.updated',
      targetType: 'webhook',
      targetId: String(numericId),
      metadata: { fields: Object.keys(parsed.data) },
    })
    return NextResponse.json({ data: { id: numericId, updated: true } })
  },
)

export const DELETE = withApiAuth(
  async (
    _request: NextRequest,
    { params }: IdRouteParams,
  ): Promise<NextResponse> => {
    const denied = await requirePermission('settings:write')
    if (denied) return denied
    const { id } = await params
    const numericId = Number.parseInt(id, 10)
    if (!Number.isFinite(numericId)) {
      return NextResponse.json(
        { error: { code: 'INVALID_ID', message: 'id must be numeric' } },
        { status: 400 },
      )
    }
    deleteWebhookEndpoint(numericId)
    await recordSessionAuditEvent({
      action: 'webhook.deleted',
      targetType: 'webhook',
      targetId: String(numericId),
    })
    return NextResponse.json({ data: { id: numericId, deleted: true } })
  },
)

export const POST = withApiAuth(
  async (
    _request: NextRequest,
    { params }: IdRouteParams,
  ): Promise<NextResponse> => {
    const denied = await requirePermission('settings:write')
    if (denied) return denied
    const { id } = await params
    const numericId = Number.parseInt(id, 10)
    if (!Number.isFinite(numericId)) {
      return NextResponse.json(
        { error: { code: 'INVALID_ID', message: 'id must be numeric' } },
        { status: 400 },
      )
    }
    // One attempt: the caller is waiting on the response.
    const attempted = await dispatchWebhookEvent(
      'test.ping',
      {
        note: 'Test ping from /api/v1/admin/webhooks/<id> POST',
        endpointId: numericId,
      },
      [],
      numericId,
    )
    if (attempted === 0) {
      return NextResponse.json(
        {
          error: {
            code: 'NOT_FOUND',
            message: 'No enabled endpoint with this id subscribes to test.ping',
          },
        },
        { status: 404 },
      )
    }
    return NextResponse.json({ data: { dispatched: true } })
  },
)
