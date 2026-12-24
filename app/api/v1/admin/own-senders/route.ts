import { withApiAuth } from '@/services/api'
import { recordSessionAuditEvent, requirePermission } from '@/services/auth'
import { createOwnSender, listOwnSenders } from '@/services/senders'
import { ownSenderInputSchema } from '@/validators/senders'
import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'

export const GET = withApiAuth(async (): Promise<NextResponse> => {
  const denied = await requirePermission('settings:read')
  if (denied) return denied
  return NextResponse.json({ data: await listOwnSenders() })
})

/** A named server labels its addresses for everyone who can see them. */
export const POST = withApiAuth(
  async (request: NextRequest): Promise<NextResponse> => {
    const denied = await requirePermission('settings:write')
    if (denied) return denied
    const parsed = ownSenderInputSchema.safeParse(
      await request.json().catch(() => null),
    )
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: {
            code: 'INVALID_INPUT',
            message: parsed.error.issues[0]?.message ?? 'Invalid server',
          },
        },
        { status: 400 },
      )
    }
    const id = await createOwnSender(parsed.data)
    await recordSessionAuditEvent({
      action: 'own_sender.created',
      targetType: 'own_sender',
      targetId: String(id),
    })
    return NextResponse.json({ data: { id } }, { status: 201 })
  },
)
