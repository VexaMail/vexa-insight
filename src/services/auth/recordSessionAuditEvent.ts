import { recordAuditEvent } from '@/services/audit'
import type { RecordAuditEventInput } from '@/types/audit'
import { getSession } from './getSession'

/**
 * Records an audit entry with the signed-in user as the actor; the actor is
 * empty for API-key callers. Needs a request, so the recovery CLI cannot use it.
 */
export async function recordSessionAuditEvent(
  input: Omit<RecordAuditEventInput, 'actorId' | 'actorEmail'>,
): Promise<void> {
  const session = await getSession()
  await recordAuditEvent({
    ...input,
    actorId: session?.user.id ?? null,
    actorEmail: session?.user.username ?? null,
  })
}
