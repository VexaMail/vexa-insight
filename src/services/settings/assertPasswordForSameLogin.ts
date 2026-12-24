import type { imapAccounts } from '@/lib/db'
import type { ImapAccountUpdate } from '@/types/settings'
import { ImapPasswordRequiredError } from './ImapPasswordRequiredError'

/**
 * Throws when an update would keep the stored password for a login it was not
 * entered for: a password belongs to one server and one username.
 */
export function assertPasswordForSameLogin(
  stored: typeof imapAccounts.$inferSelect,
  account: ImapAccountUpdate,
): void {
  if (!stored.password) return
  const isSameServer =
    stored.server.trim().toLowerCase() === account.server.trim().toLowerCase()
  const isSameUser = stored.username.trim() === account.username.trim()
  if (!isSameServer || !isSameUser) {
    throw new ImapPasswordRequiredError(account.label)
  }
}
