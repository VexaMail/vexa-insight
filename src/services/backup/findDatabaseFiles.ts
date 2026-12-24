import fs from 'node:fs'
import path from 'node:path'

/** Every SQLite database under `folder`, whatever its name. */
export function findDatabaseFiles(folder: string): string[] {
  const header = 'SQLite format 3\0'
  const skipped = ['node_modules', '.next']
  if (!fs.existsSync(folder)) return []
  return fs.readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    const target = path.join(folder, entry.name)
    if (entry.isDirectory()) {
      return skipped.includes(entry.name) ? [] : findDatabaseFiles(target)
    }
    if (!entry.isFile()) return []
    const start = Buffer.alloc(header.length)
    const file = fs.openSync(target, 'r')
    try {
      fs.readSync(file, start, 0, start.length, 0)
    } finally {
      fs.closeSync(file)
    }
    return start.toString('latin1') === header ? [target] : []
  })
}
