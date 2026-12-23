import { withApiAuth } from '@/services/api'
import { recordSessionAuditEvent, requirePermission } from '@/services/auth'
import { createUser, getUsers } from '@/services/users'
import { createUserInputSchema } from '@/validators/users'
import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'
import { userErrorResponse } from './userErrorResponse'

export const GET = withApiAuth(async (): Promise<NextResponse> => {
  const denied = await requirePermission('users:read')
  if (denied) return denied
  const usersList = getUsers()
  return NextResponse.json({ data: usersList })
})

export const POST = withApiAuth(
  async (request: NextRequest): Promise<NextResponse> => {
    const denied = await requirePermission('users:write')
    if (denied) return denied

    let body: unknown
    try {
      body = await request.json()
    } catch {
      return NextResponse.json(
        { error: { code: 'BAD_REQUEST', message: 'Invalid JSON body' } },
        { status: 400 },
      )
    }

    const parsed = createUserInputSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: {
            code: 'VALIDATION_ERROR',
            message:
              parsed.error.issues[0]?.message ??
              'Username and password are required',
          },
        },
        { status: 400 },
      )
    }

    try {
      const result = await createUser(parsed.data)
      await recordSessionAuditEvent({
        action: 'user.created',
        targetType: 'user',
        targetId: result.id,
        metadata: { role: parsed.data.role ?? 'user' },
      })
      return NextResponse.json({ data: result })
    } catch (err: unknown) {
      return userErrorResponse(err)
    }
  },
)
