import { sql } from 'drizzle-orm'
import { getDb } from './client'

/**
 * Drops the bytes of overwritten values from the files on disk. SQLite runs
 * with `secure_delete` off, so an updated cell keeps its old content until
 * `VACUUM` rewrites the file, and the write-ahead log keeps its own copy until
 * a checkpoint truncates it. Cannot run inside a transaction, and throws when
 * another connection keeps the log from being truncated.
 */
export function rewriteDatabaseFile(): void {
  const db = getDb()
  db.run(sql`VACUUM`)
  const busy = db.$client.pragma('wal_checkpoint(TRUNCATE)', { simple: true })
  if (busy !== 0) {
    throw new Error('The write-ahead log is in use and was not truncated.')
  }
}
