import type { MailServerStatus } from '@/types/mail-servers'

export const MAIL_SERVER_STATUS_LABELS: Record<MailServerStatus, string> = {
  ok: 'Encrypted',
  bad_certificate: 'Certificate not valid',
  tls_failed: 'TLS fails',
  no_tls: 'Not encrypted',
  rejected: 'Refused the session',
  unreachable: 'No answer',
}
