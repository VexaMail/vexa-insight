import { getDb } from './client'

/**
 * Records in the database that its file has to be rewritten. Call it in the
 * transaction that replaces a secret, then `finishDatabaseRewrite` after it:
 * the record outlives a failed rewrite or a crash.
 */
export function requestDatabaseRewrite(): void {
  getDb().$client.pragma('user_version = 0')
}
