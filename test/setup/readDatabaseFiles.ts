import fs from 'node:fs'

/** The raw content of a test database and its write-ahead log. */
export function readDatabaseFiles(dbPath: string): string {
  return [dbPath, `${dbPath}-wal`]
    .filter((file) => fs.existsSync(file))
    .map((file) => fs.readFileSync(file, 'latin1'))
    .join('')
}
