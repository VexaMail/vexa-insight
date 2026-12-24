import { finishDatabaseRewrite } from '@/lib/db'
import { encryptLegacyWebhookSecrets } from '@/services/notifications'
import { encryptLegacyImapPasswords } from './encryptLegacyImapPasswords'
import { encryptLegacyMaxmindLicenseKey } from './encryptLegacyMaxmindLicenseKey'

/**
 * Boot step that encrypts the credentials earlier releases stored in clear.
 * A failure in one kind is logged and never stops the other or the startup.
 * The database file is then rewritten when an earlier rewrite failed, or once
 * for a database that comes from a release that did not keep track of it.
 */
export function encryptLegacySecrets(): void {
  const upgrades = [
    ['IMAP passwords', () => encryptLegacyImapPasswords().migrated],
    ['MaxMind license keys', encryptLegacyMaxmindLicenseKey],
    ['webhook signing secrets', encryptLegacyWebhookSecrets],
  ] as const
  for (const [label, upgrade] of upgrades) {
    try {
      const migrated = upgrade()
      if (migrated > 0) {
        console.info(`[crypto] encrypted ${String(migrated)} legacy ${label}`)
      }
    } catch (err) {
      console.warn(`[crypto] failed to encrypt legacy ${label}`, err)
    }
  }
  finishDatabaseRewrite()
}
