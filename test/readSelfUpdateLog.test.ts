import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { afterAll, afterEach, describe, expect, it, vi } from 'vitest'
import type * as UpdateConstants from '../src/constants/updates'

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'self-update-log-'))
const logPath = path.join(dir, 'self-update.log')
const lockPath = path.join(dir, 'self-update.lock')
const scriptPath = path.join(dir, 'update.sh')

vi.mock('@/constants/updates', async (importOriginal) => ({
  ...(await importOriginal<typeof UpdateConstants>()),
  SELF_UPDATE_LOG_PATH: logPath,
  SELF_UPDATE_LOCK_PATH: lockPath,
  SELF_UPDATE_SCRIPT_PATH: scriptPath,
}))

const { readSelfUpdateLog, runSelfUpdate } =
  await import('../src/services/updates').then(async (updates) => ({
    ...updates,
    ...(await import('../src/services/updates/readSelfUpdateLog')),
  }))

afterEach(() => {
  fs.rmSync(lockPath, { force: true })
})

afterAll(() => {
  fs.rmSync(dir, { recursive: true, force: true })
})

describe('readSelfUpdateLog', () => {
  it('returns an empty tail when the log does not exist', () => {
    expect(readSelfUpdateLog()).toEqual({
      lines: [],
      modifiedAt: null,
      running: false,
    })
  })

  it('reads an update as running from the moment it is started', () => {
    fs.writeFileSync(logPath, '=== self-update succeeded: earlier ===\n')
    fs.writeFileSync(scriptPath, 'sleep 30\n')
    runSelfUpdate(null)
    const pid = Number(fs.readFileSync(lockPath, 'utf8'))
    try {
      expect(readSelfUpdateLog().running).toBe(true)
    } finally {
      process.kill(pid)
    }
  })

  it.each([
    'self-update succeeded\nSending SIGTERM to parent PID 1\n',
    'ERROR: build failed\nROLLBACK: restoring\nHEAD is now at abc\n',
  ])('reads a finished update as finished whatever it wrote last', (text) => {
    fs.writeFileSync(logPath, text)
    const tail = readSelfUpdateLog()
    expect(tail.running).toBe(false)
    expect(tail.lines).toEqual(text.trim().split('\n'))
    expect(tail.modifiedAt).not.toBeNull()
  })

  it('does not count the lock of a killed update', () => {
    fs.writeFileSync(lockPath, String(spawnSync('true').pid))
    expect(readSelfUpdateLog().running).toBe(false)
  })
})
