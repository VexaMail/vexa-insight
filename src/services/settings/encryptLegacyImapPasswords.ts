import {
  finishDatabaseRewrite,
  getDb,
  imapAccounts,
  requestDatabaseRewrite,
} from '@/lib/db'
import { encryptSecret, isEncrypted } from '@/services/crypto'
import { resolveSecretKey } from '@/services/settings-store'
import type { PasswordMigrationResult } from '@/types/settings'
import { eq } from 'drizzle-orm'

/**
 * One-shot migration that walks `imap_accounts` and replaces any plaintext
 * password (no `v1:` prefix) with a freshly encrypted blob, then rewrites the
 * database file so the old values do not stay in its free space.
 *
 * Safe to call repeatedly: rows already encrypted are skipped. Bails out
 * silently when the SECRET_KEY is unset so first-boot-before-install does
 * nothing destructive. Resolves the key directly rather than through
 * `getConfig()` to avoid pulling the full config cache during early startup.
 */
function encryptLegacyImapPasswords(): PasswordMigrationResult {
  const secretKey = resolveSecretKey()
  if (!secretKey) return { migrated: 0 }
  const migrated = getDb().transaction((tx) => {
    let count = 0
    for (const row of tx.select().from(imapAccounts).all()) {
      if (!row.password || isEncrypted(row.password)) continue
      tx.update(imapAccounts)
        .set({ password: encryptSecret(row.password, secretKey) })
        .where(eq(imapAccounts.id, row.id))
        .run()
      count += 1
    }
    if (count > 0) requestDatabaseRewrite()
    return count
  })
  if (migrated > 0) finishDatabaseRewrite()
  return { migrated }
}

export { encryptLegacyImapPasswords }
