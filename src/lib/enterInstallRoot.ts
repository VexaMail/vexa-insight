import fs from 'node:fs'
import path from 'node:path'

/**
 * Moves the process to the folder of the installation when it was started as
 * `.next/standalone/server.js`, and returns the working directory.
 *
 * That server changes to its own folder, and `next build` deletes the folder:
 * a database, a GeoIP file or an update log under a relative path would be
 * created there and lost with the next update. A copy of the standalone output
 * somewhere else, such as the Docker image, stays where it is.
 */
export function enterInstallRoot(): string {
  const current = process.cwd()
  const buildDir = path.dirname(current)
  if (
    path.basename(current) !== 'standalone' ||
    path.basename(buildDir) !== '.next'
  ) {
    return current
  }
  const root = path.dirname(buildDir)
  const migrations = path.join(
    /* turbopackIgnore: true */ root,
    'drizzle',
    'meta',
    '_journal.json',
  )
  if (!fs.existsSync(migrations)) return current
  process.chdir(root)
  return root
}
