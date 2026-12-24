import { replaceSndsStatusRows } from './replaceSndsStatusRows'
import { saveSndsConnection } from './saveSndsConnection'

/**
 * Forgets the SNDS tokens. Stored report rows stay: they are history, and a
 * reconnect only adds to them. The list of flagged ranges goes: it says how
 * things are now, and nothing would refresh it.
 */
export function disconnectSnds(): void {
  replaceSndsStatusRows([], new Date())
  saveSndsConnection({
    refreshTokenEncrypted: null,
    pendingVerifierEncrypted: null,
    pendingCreatedAt: null,
    connectedAt: null,
    lastSyncStatus: null,
    lastSyncError: null,
  })
}
