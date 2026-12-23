import { recordAuditEvent } from '@/services/audit'
import type { RecordAuditEventInput } from '@/types/audit'

/** Audits a recovery command. There is no session, so the source is named. */
export async function recordRecoveryEvent(
  input: Pick<
    RecordAuditEventInput,
    'action' | 'metadata' | 'targetId' | 'targetType'
  >,
): Promise<void> {
  await recordAuditEvent({
    ...input,
    metadata: { ...input.metadata, source: 'recovery-cli' },
  })
}
