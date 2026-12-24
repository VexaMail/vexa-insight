import { getDb } from './client'
import { DATABASE_REWRITE_DONE } from './databaseRewriteDone'
import { rewriteDatabaseFile } from './rewriteDatabaseFile'

/**
 * Rewrites the database file when that is due and returns whether nothing is
 * left to do. A failure leaves the data as it was and the rewrite due, so the
 * next start tries again. Never throws: the secrets themselves are already
 * replaced when it runs.
 */
export function finishDatabaseRewrite(): boolean {
  try {
    const db = getDb()
    const version = db.$client.pragma('user_version', { simple: true })
    if (version === DATABASE_REWRITE_DONE) return true
    if (db.$client.inTransaction) return false
    rewriteDatabaseFile()
    db.$client.pragma(`user_version = ${String(DATABASE_REWRITE_DONE)}`)
    return true
  } catch (err) {
    console.warn(
      '[db] could not rewrite the database file; the next start tries again',
      err,
    )
    return false
  }
}
