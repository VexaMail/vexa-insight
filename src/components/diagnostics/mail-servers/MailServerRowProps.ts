import type { MailServerCheck } from '@/types/mail-servers'

export type MailServerRowProps = Readonly<{
  server: MailServerCheck
  checkedAt: string
}>
