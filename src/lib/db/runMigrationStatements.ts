import type Database from 'better-sqlite3'
import { isTolerableSqlError } from './isTolerableSqlError'

/**
 * Runs every statement of one migration file and `onApplied` in a single
 * transaction, so a process killed half way leaves the file unapplied instead
 * of a table dropped and not yet renamed.
 *
 * SQLite ignores `PRAGMA foreign_keys` inside a transaction, so a file that
 * switches the checks off gets that done around it.
 */
export function runMigrationStatements(
  db: Database.Database,
  sql: string,
  onApplied: () => void,
): void {
  const foreignKeysPragma = /^PRAGMA\s+foreign_keys\b/i
  const all = sql
    .split('--> statement-breakpoint')
    .flatMap((part) => part.split(';\\n'))
    .map((part) => part.replace(/^(?:\s*--[^\n]*\n)+/, '').trim())
    .filter(Boolean)
  const statements = all.filter((stmt) => !foreignKeysPragma.test(stmt))
  const wereEnforced = db.pragma('foreign_keys', { simple: true }) === 1
  if (statements.length < all.length) db.pragma('foreign_keys = OFF')

  const apply = db.transaction(() => {
    for (const stmt of statements) {
      try {
        db.prepare(stmt).run()
      } catch (err: unknown) {
        if (!isTolerableSqlError(stmt, err)) throw err
      }
    }
    if (statements.length > 0) onApplied()
  })
  try {
    apply.immediate()
  } finally {
    if (wereEnforced) db.pragma('foreign_keys = ON')
  }
}
