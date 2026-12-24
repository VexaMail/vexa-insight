import type { MailServerCertificate } from './MailServerCertificate'
import type { MailServerStatus } from './MailServerStatus'

/** What one mail server of a domain answered on port 25. */
export type MailServerCheck = {
  readonly host: string
  readonly status: MailServerStatus
  /** What went wrong, in the words of the server or of the network. */
  readonly problem: string | null
  readonly address: string | null
  /** The first line the server sent. */
  readonly banner: string | null
  /** E.g. "TLSv1.3". */
  readonly tlsVersion: string | null
  readonly certificate: MailServerCertificate | null
}
