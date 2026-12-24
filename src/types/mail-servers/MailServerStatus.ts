/**
 * How far a mail server got: `ok` offers TLS with a certificate that is valid
 * for its name, `bad_certificate` encrypts with one that is not, `tls_failed`
 * offers TLS that does not work, `no_tls` does not offer it, `rejected` answers
 * but takes no session, and `unreachable` gives no answer.
 */
export type MailServerStatus =
  | 'ok'
  | 'bad_certificate'
  | 'tls_failed'
  | 'no_tls'
  | 'rejected'
  | 'unreachable'
