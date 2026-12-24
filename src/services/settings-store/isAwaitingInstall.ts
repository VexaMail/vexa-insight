import { getDb, users } from '@/lib/db'
import type { SettingsRow } from '@/types/config'

/**
 * True until the instance is in use. An existing account counts as in use even
 * without the wizard's marker: the recovery CLI creates one without it.
 */
export function isAwaitingInstall(
  row: Pick<SettingsRow, 'installedAt'>,
): boolean {
  if (row.installedAt !== null) return false
  return !getDb().select({ id: users.id }).from(users).limit(1).get()
}
