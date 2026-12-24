import type { MailServerCheck } from './MailServerCheck'

/** The last connection test of a domain's mail servers. */
export type MailServersReport = {
  /** ISO timestamp. */
  readonly checkedAt: string
  /** In order of preference; empty when the domain receives no mail. */
  readonly servers: readonly MailServerCheck[]
  /** Servers beyond the ones a test covers. */
  readonly skipped: number
}
