import { withApiAuth } from '@/services/api'
import { recordAuditEvent } from '@/services/audit'
import { getSessionActor, requirePermission } from '@/services/auth'
import { deleteUser, updateUser } from '@/services/users'
import type { IdRouteParams } from '@/types/api'
import { updateUserInputSchema } from '@/validators/users'
import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'
import { userErrorResponse } from '../userErrorResponse'

export const PUT = withApiAuth(
  async (
    request: NextRequest,
    context: IdRouteParams,
  ): Promise<NextResponse> => {
    const denied = await requirePermission('users:write')
    if (denied) return denied

    const { id } = await context.params

    let body: unknown
    try {
      body = await request.json()
    } catch {
      return NextResponse.json(
        { error: { code: 'BAD_REQUEST', message: 'Invalid JSON body' } },
        { status: 400 },
      )
    }

    const parsed = updateUserInputSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: {
            code: 'VALIDATION_ERROR',
            message: parsed.error.issues[0]?.message ?? 'Invalid user update',
          },
        },
        { status: 400 },
      )
    }

    try {
      await updateUser(id, parsed.data)
      return NextResponse.json({ data: { success: true } })
    } catch (err: unknown) {
      return userErrorResponse(err)
    }
  },
)

export const DELETE = withApiAuth(
  async (
    _request: NextRequest,
    context: IdRouteParams,
  ): Promise<NextResponse> => {
    const denied = await requirePermission('users:write')
    if (denied) return denied

    const { id } = await context.params

    try {
      // Read the actor first: deleting one's own account ends the session.
      const actor = await getSessionActor()
      const { username } = deleteUser(id)
      await recordAuditEvent({
        action: 'user.deleted',
        actorId: actor?.id ?? null,
        actorEmail: actor?.name ?? null,
        targetType: 'user',
        targetId: id,
        metadata: { username },
      })
      return NextResponse.json({ data: { success: true } })
    } catch (err: unknown) {
      return userErrorResponse(err)
    }
  },
)
