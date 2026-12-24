import { SELF_UPDATE_LOCK_PATH } from '@/constants/updates'
import fs from 'node:fs'

/**
 * True while the process named in the update lock is alive. A lock left behind
 * by a killed update names no live process and counts for nothing.
 */
export function isSelfUpdateRunning(): boolean {
  try {
    const pid = Number(fs.readFileSync(SELF_UPDATE_LOCK_PATH, 'utf8').trim())
    if (!Number.isInteger(pid) || pid <= 0) return false
    process.kill(pid, 0)
    return true
  } catch (error: unknown) {
    // The process exists but belongs to another user.
    return error instanceof Error && 'code' in error && error.code === 'EPERM'
  }
}
