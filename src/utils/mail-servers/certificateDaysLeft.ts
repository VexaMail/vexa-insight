import type { MailServerCertificate } from '@/types/mail-servers'

/** Whole days until the certificate expires; negative once it has. */
export function certificateDaysLeft(
  { validTo }: MailServerCertificate,
  now: number,
): number {
  return Math.floor((Date.parse(validTo) - now) / 86_400_000)
}
