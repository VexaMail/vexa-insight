import { requireAdminAuth } from '@/services/api'
import { recordSessionAuditEvent } from '@/services/auth'
import { disconnectSnds, getSndsConnectionPublic } from '@/services/snds'
import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'

export function GET(request: NextRequest): NextResponse {
  const auth = requireAdminAuth(request)
  if (auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status })
  }
  return NextResponse.json({ data: getSndsConnectionPublic() })
}

export async function DELETE(request: NextRequest): Promise<NextResponse> {
  const auth = requireAdminAuth(request)
  if (auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status })
  }
  disconnectSnds()
  await recordSessionAuditEvent({
    action: 'settings.updated',
    targetType: 'settings',
    metadata: { fields: ['snds.connection'] },
  })
  return NextResponse.json({ data: getSndsConnectionPublic() })
}
