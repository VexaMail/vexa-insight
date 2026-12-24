import type { MailServerCertificate } from '@/types/mail-servers'

export type MailServerCertificateLineProps = Readonly<{
  certificate: MailServerCertificate
  /** ISO timestamp the days left count from. */
  checkedAt: string
}>
