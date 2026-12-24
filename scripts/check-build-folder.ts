#!/usr/bin/env tsx
/**
 * Vexa Insight - refuses to build over a database.
 *
 * `next build` deletes `.next`. Up to 0.6.0, a server started as
 * `node .next/standalone/server.js` with a relative DATABASE_URL kept its
 * database in there, so the build of an update deleted it. `pnpm run build`
 * runs this first.
 */
import { findDatabaseFiles } from '@/services/backup/findDatabaseFiles'

export function main(): void {
  const found = findDatabaseFiles('.next/standalone')
  if (found.length > 0) {
    console.error(
      [
        'Not building: the build would delete this database.',
        ...found.map((file) => `  ${file}`),
        '',
        'Vexa Insight now keeps it in the data folder of the installation.',
        'Stop the service and follow "If the server runs as',
        'node .next/standalone/server.js" in docs/UPDATING.md to move it.',
      ].join('\n'),
    )
    process.exit(1)
  }
}

main()
