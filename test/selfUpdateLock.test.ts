import { spawn, spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

const SCRIPT = path.resolve('scripts/self-update.sh')
let dir = ''
let lock = ''
let log = ''

// Not a git checkout, so the script stops right after taking the lock.
const run = () =>
  spawnSync('/bin/bash', [SCRIPT], {
    env: { ...process.env, VEXA_APP_DIR: dir, VEXA_UPDATE_LOG: log },
  }).status

beforeEach(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'self-update-lock-'))
  fs.mkdirSync(path.join(dir, 'data'))
  lock = path.join(dir, 'data', 'self-update.lock')
  log = path.join(dir, 'data', 'self-update.log')
})

afterEach(() => {
  fs.rmSync(dir, { recursive: true, force: true })
})

describe('the self-update lock', () => {
  it('turns a second update away and leaves the first one its lock', () => {
    const first = spawn('sleep', ['30'])
    try {
      fs.writeFileSync(lock, String(first.pid))
      expect(run()).toBe(10)
      expect(fs.readFileSync(lock, 'utf8')).toBe(String(first.pid))
    } finally {
      first.kill()
    }
  })

  it('is taken over from an update that was killed', () => {
    const { pid } = spawnSync('true')
    fs.writeFileSync(lock, String(pid))
    expect(run()).toBe(2)
    expect(fs.existsSync(lock)).toBe(false)
  })

  it('is released, and the log says last that the update failed', () => {
    expect(run()).toBe(2)
    expect(fs.existsSync(lock)).toBe(false)
    expect(fs.readFileSync(log, 'utf8').trim().split('\n').at(-1)).toMatch(
      /^=== self-update failed \(exit 2\)/,
    )
  })
})
