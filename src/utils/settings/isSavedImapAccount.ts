import type { ImapAccountFormEntry } from '@/types/settings'

/** Whether a mailbox row holds exactly what is stored, so a test speaks of it. */
export function isSavedImapAccount(
  account: ImapAccountFormEntry,
  savedAccounts: readonly ImapAccountFormEntry[],
): boolean {
  const saved = savedAccounts.find(({ id }) => id > 0 && id === account.id)
  return JSON.stringify(saved) === JSON.stringify(account)
}
