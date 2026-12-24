import { requireAdminAuth } from '@/services/api'
import { recordSessionAuditEvent } from '@/services/auth'
import { getAiSettingsPublic } from '@/services/settings'
import { aiSettingsUpdateSchema } from '@/validators/ai'
import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'
import { validationErrorResponse } from '../ai-models/validationErrorResponse'
import { applyAiSettingsUpdate } from './applyAiSettingsUpdate'

export function GET(request: NextRequest): NextResponse {
  const auth = requireAdminAuth(request)
  if (auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status })
  }
  const data = getAiSettingsPublic()
  return NextResponse.json({ data })
}

export async function PUT(request: NextRequest): Promise<NextResponse> {
  const auth = requireAdminAuth(request)
  if (auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status })
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json(
      { error: { code: 'BAD_REQUEST', message: 'Invalid JSON body' } },
      { status: 400 },
    )
  }

  const parsed = aiSettingsUpdateSchema.safeParse(body)
  if (!parsed.success) {
    return validationErrorResponse(
      parsed.error.issues[0]?.message ?? 'Invalid AI settings',
    )
  }

  const rejected = await applyAiSettingsUpdate(parsed.data)
  if (rejected) return rejected

  await recordSessionAuditEvent({
    action: 'settings.updated',
    targetType: 'settings',
    metadata: { fields: Object.keys(parsed.data).map((key) => `ai.${key}`) },
  })

  const data = getAiSettingsPublic()
  return NextResponse.json({ data })
}
