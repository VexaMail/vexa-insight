import { getDatabaseUrl } from '@/lib/config'
import { resolveDbFilePath } from '@/lib/db'

/** Where a snapshot goes when no path is given: beside the database. */
export function defaultSnapshotPath(): string {
  const stamp = new Date().toISOString().replaceAll(/[:-]|\.\d+/g, '')
  return `${resolveDbFilePath(getDatabaseUrl())}.backup.${stamp}`
}
