#!/usr/bin/env tsx
/**
 * Vexa Insight - database snapshot entrypoint.
 *
 * Usage:
 *   npx tsx scripts/backup-db.ts [destination]
 *
 * Writes a consistent copy of the database named by DATABASE_URL. With no
 * argument the snapshot lands beside the database as
 * `<database>.backup.<UTC timestamp>`. Prints the path it wrote, which is what
 * `self-update.sh` reads.
 */
import { createDatabaseSnapshot, defaultSnapshotPath } from '@/services/backup'

export function main(argv: string[]): void {
  console.log(createDatabaseSnapshot(argv[0] ?? defaultSnapshotPath()))
}

try {
  main(process.argv.slice(2))
} catch (error: unknown) {
  console.error(
    '[backup-db] Failed:',
    error instanceof Error ? error.message : error,
  )
  process.exit(1)
}
