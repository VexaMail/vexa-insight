import type { MailServerStatus } from '@/types/mail-servers'
import type { StatusTone } from '@/types/ui'

/** Unreachable is unknown: many networks block port 25 on the way out. */
export const MAIL_SERVER_STATUS_TONES: Record<MailServerStatus, StatusTone> = {
  ok: 'success',
  bad_certificate: 'warning',
  tls_failed: 'danger',
  no_tls: 'danger',
  rejected: 'warning',
  unreachable: 'unknown',
}
