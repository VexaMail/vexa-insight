import { recordSessionAuditEvent } from '@/services/auth'
import type { UserUpdateInput } from '@/types/users'

/**
 * Audits an account edit. Only field names are stored for the rest of the
 * edit; a password change is audited where its sessions are revoked.
 */
export async function recordUserUpdate(
  id: string,
  previousRole: string,
  data: UserUpdateInput,
): Promise<void> {
  if (data.role && data.role !== previousRole) {
    await recordSessionAuditEvent({
      action: 'user.role.changed',
      targetType: 'user',
      targetId: id,
      metadata: { from: previousRole, to: data.role },
    })
  }
  const fields = [
    ...(data.username ? ['username'] : []),
    ...(data.allowedDomains === undefined ? [] : ['allowedDomains']),
  ]
  if (fields.length === 0) return
  await recordSessionAuditEvent({
    action: 'user.updated',
    targetType: 'user',
    targetId: id,
    metadata: { fields },
  })
}
