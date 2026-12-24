import { recordAuditEvent } from '@/services/audit'
import type { SignedInAccount } from '@/types/two-factor'

export async function recordTwoFactorChange(
  { user }: SignedInAccount,
  change: 'enabled' | 'disabled',
): Promise<void> {
  await recordAuditEvent({
    action: `auth.two_factor.${change}`,
    actorId: user.id,
    actorEmail: user.username,
    targetType: 'user',
    targetId: user.id,
  })
}
