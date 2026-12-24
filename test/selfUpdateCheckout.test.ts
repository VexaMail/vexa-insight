import { execFileSync, spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { afterEach, beforeEach, expect, it } from 'vitest'

const SCRIPT = path.resolve('scripts/self-update.sh')
let root = ''
let app = ''

const git = (...args: string[]) =>
  execFileSync(
    'git',
    ['-c', 'user.name=t', '-c', 'user.email=t@example.com', ...args],
    { cwd: app, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] },
  ).trim()

const release = (version: string) => {
  fs.writeFileSync(path.join(app, 'version'), version)
  git('add', '.')
  git('commit', '-qm', version)
  git('tag', version)
}

/** Runs the script with a pnpm that logs its calls; `build` may fail. */
const update = (buildStatus: number) => {
  const pnpm = path.join(root, 'pnpm')
  const calls = path.join(root, 'calls')
  fs.writeFileSync(
    pnpm,
    `#!/bin/bash
echo "$1 $(cat version)" >> ${calls}
if [ "$1" = exec ]; then touch ${root}/backup; echo ${root}/backup; fi
if [ "$1" = run ]; then exit ${String(buildStatus)}; fi
`,
    { mode: 0o755 },
  )
  const { status } = spawnSync('/bin/bash', [SCRIPT], {
    cwd: app,
    env: {
      ...process.env,
      VEXA_APP_DIR: app,
      VEXA_UPDATE_LOG: path.join(root, 'data', 'self-update.log'),
      VEXA_PNPM: pnpm,
      VEXA_PARENT_PID: '',
    },
  })
  return { status, calls: fs.readFileSync(calls, 'utf8').trim().split('\n') }
}

beforeEach(() => {
  root = fs.mkdtempSync(path.join(os.tmpdir(), 'self-update-checkout-'))
  app = path.join(root, 'app')
  fs.mkdirSync(app)
  git('init', '-q')
  release('v0.9.0')
  release('v0.10.0')
  release('v0.11.0-beta.1')
  git('checkout', '-q', '--detach', 'v0.9.0')
})
afterEach(() => {
  fs.rmSync(root, { recursive: true, force: true })
})

it('moves a checkout pinned to a tag to the latest release', () => {
  expect(update(0).status).toBe(0)
  expect(git('describe', '--tags', '--exact-match')).toBe('v0.10.0')
})

it('puts the previous dependencies back when the build fails', () => {
  const { status, calls } = update(1)
  expect(status).toBe(8)
  expect(git('describe', '--tags', '--exact-match')).toBe('v0.9.0')
  expect(calls.at(-1)).toBe('install v0.9.0')
})
