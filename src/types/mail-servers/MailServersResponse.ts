import type { MailServersReport } from './MailServersReport'

/** Body of `POST /api/v1/domains/{id}/mail-servers/check`. */
export type MailServersResponse = {
  readonly data?: MailServersReport
  readonly error?: { readonly message?: string }
}
