import { createAlertRule, listVisibleAlertRules } from '@/services/alerts'
import { withApiAuth } from '@/services/api'
import { recordSessionAuditEvent, requirePermission } from '@/services/auth'
import { alertRuleInputSchema } from '@/validators/alerts'
import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'

export const GET = withApiAuth(async (): Promise<NextResponse> => {
  const denied = await requirePermission('settings:read')
  if (denied) return denied
  return NextResponse.json({ data: await listVisibleAlertRules() })
})

/** A firing rule sends the event of its kind to the configured webhooks. */
export const POST = withApiAuth(
  async (request: NextRequest): Promise<NextResponse> => {
    const denied = await requirePermission('settings:write')
    if (denied) return denied
    const parsed = alertRuleInputSchema.safeParse(
      await request.json().catch(() => null),
    )
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: {
            code: 'INVALID_INPUT',
            message: parsed.error.issues[0]?.message ?? 'Invalid alert rule',
          },
        },
        { status: 400 },
      )
    }
    const id = await createAlertRule(parsed.data)
    await recordSessionAuditEvent({
      action: 'alert_rule.created',
      targetType: 'alert_rule',
      targetId: String(id),
    })
    return NextResponse.json({ data: { id } }, { status: 201 })
  },
)
