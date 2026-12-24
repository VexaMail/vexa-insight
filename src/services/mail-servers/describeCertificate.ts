import type { MailServerCertificate } from '@/types/mail-servers'
import type { TLSSocket } from 'node:tls'

/** The parts of the server's certificate the screen shows. */
export function describeCertificate(
  socket: TLSSocket,
): MailServerCertificate | null {
  const certificate = socket.getPeerCertificate()
  const validTo = Date.parse(certificate.valid_to)
  if (Number.isNaN(validTo)) return null
  const { subject, issuer, subjectaltname } = certificate
  return {
    subject: [subject.CN].flat()[0] ?? subjectaltname ?? '',
    issuer: [issuer.O ?? issuer.CN].flat()[0] ?? '',
    validTo: new Date(validTo).toISOString(),
  }
}
