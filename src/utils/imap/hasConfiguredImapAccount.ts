import type { AppConfig } from '@/types/config'

/** Whether any mailbox is complete enough for the scheduler to poll it. */
export function hasConfiguredImapAccount(config: AppConfig): boolean {
  return config.imapAccounts.some((account) =>
    Boolean(account.server && account.username && account.password),
  )
}
