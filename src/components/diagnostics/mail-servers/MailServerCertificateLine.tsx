import { CERTIFICATE_EXPIRY_WARNING_DAYS } from '@/constants/mail-servers'
import { certificateDaysLeft } from '@/utils/mail-servers'
import type { MailServerCertificateLineProps } from './MailServerCertificateLineProps'

/** Whose certificate it is and until when, louder when that is soon. */
export function MailServerCertificateLine({
  certificate,
  checkedAt,
}: MailServerCertificateLineProps) {
  const days = certificateDaysLeft(certificate, Date.parse(checkedAt))
  const date = certificate.validTo.slice(0, 10)
  const isSoon = days < CERTIFICATE_EXPIRY_WARNING_DAYS
  return (
    <p className="text-muted-foreground">
      Certificate for {certificate.subject || 'no name'}, from{' '}
      {certificate.issuer || 'an unnamed issuer'},{' '}
      <span className={isSoon ? 'text-danger font-medium' : undefined}>
        {days < 0
          ? `expired on ${date}`
          : `valid until ${date} (${String(days)} days)`}
      </span>
    </p>
  )
}
