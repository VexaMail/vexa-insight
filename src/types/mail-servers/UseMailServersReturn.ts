import type { MailServersReport } from './MailServersReport'

export type UseMailServersReturn = {
  readonly report: MailServersReport | null
  readonly error: string | null
  readonly pending: boolean
  readonly check: () => void
}
