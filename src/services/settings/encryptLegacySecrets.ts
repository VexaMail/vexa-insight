import { encryptLegacyWebhookSecrets } from '@/services/notifications'
import { encryptLegacyImapPasswords } from './encryptLegacyImapPasswords'

/**
 * Boot step that encrypts the credentials earlier releases stored in clear.
 * A failure in one kind is logged and never stops the other or the startup.
 */
export function encryptLegacySecrets(): void {
  const upgrades = [
    ['IMAP passwords', () => encryptLegacyImapPasswords().migrated],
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
}
