import type { MailServersReport } from '@/types/mail-servers'
import type { DiagnosticsDnsTabProps } from './DiagnosticsDnsTabProps'

export type TransportTabProps = DiagnosticsDnsTabProps & {
  readonly domainId: number
  readonly mailServers: MailServersReport | null
}
