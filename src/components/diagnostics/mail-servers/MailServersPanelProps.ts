import type { MailServersReport } from '@/types/mail-servers'

export type MailServersPanelProps = Readonly<{
  domainId: number
  /** The stored test, if there is one. */
  stored: MailServersReport | null
}>
