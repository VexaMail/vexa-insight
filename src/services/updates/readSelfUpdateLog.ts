import {
  SELF_UPDATE_LOG_PATH,
  SELF_UPDATE_LOG_TAIL_LINES,
} from '@/constants/updates'
import type { SelfUpdateLogTail } from '@/types/updates'
import fs from 'node:fs'
import { isSelfUpdateRunning } from './isSelfUpdateRunning'

/**
 * Read the tail of the self-update log so the UI can show recent
 * progress. `running` comes from the update's lock, not from the log.
 */
export function readSelfUpdateLog(): SelfUpdateLogTail {
  let fd: number | undefined
  try {
    // One descriptor for both calls, so the size and mtime describe the same
    // file the contents came from even if the log is rotated in between.
    fd = fs.openSync(SELF_UPDATE_LOG_PATH, 'r')
    const stat = fs.fstatSync(fd)
    const raw = fs.readFileSync(fd, 'utf8')
    const allLines = raw.split('\n')
    const lines = allLines
      .slice(-SELF_UPDATE_LOG_TAIL_LINES)
      .filter((line) => line.length > 0)
    return {
      lines,
      modifiedAt: stat.mtime.toISOString(),
      running: isSelfUpdateRunning(),
    }
  } catch {
    return { lines: [], modifiedAt: null, running: isSelfUpdateRunning() }
  } finally {
    if (fd !== undefined) fs.closeSync(fd)
  }
}
