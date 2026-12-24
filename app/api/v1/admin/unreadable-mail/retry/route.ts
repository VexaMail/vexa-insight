import { withApiAuth } from '@/services/api'
import { recordSessionAuditEvent, requirePermission } from '@/services/auth'
import { readKeptMail } from '@/services/imap'
import { NextResponse } from 'next/server'

/** Reads the kept mail that held no readable report again, now. */
export const POST = withApiAuth(async (): Promise<NextResponse> => {
  const denied = await requirePermission('settings:write')
  if (denied) return denied
  const result = await readKeptMail(false)
  await recordSessionAuditEvent({
    action: 'unreadable_mail.retried',
    targetType: 'ingest',
    metadata: { read: result.read, unreadable: result.unreadable },
  })
  return NextResponse.json({ data: result })
})
