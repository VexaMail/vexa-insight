import Database from 'better-sqlite3'
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { afterEach, beforeEach, expect, it } from 'vitest'

const TSX = path.resolve('node_modules/.bin/tsx')
let app = ''

const run = (script: string) =>
  spawnSync(
    TSX,
    ['--tsconfig', path.resolve('tsconfig.json'), path.resolve(script)],
    { cwd: app, encoding: 'utf8' },
  )

beforeEach(() => {
  app = fs.mkdtempSync(path.join(os.tmpdir(), 'build-scripts-'))
  fs.mkdirSync(path.join(app, '.next/standalone/data'), { recursive: true })
})
afterEach(() => {
  fs.rmSync(app, { recursive: true, force: true })
})

it('refuses to build over a database, and says which', () => {
  const file = path.join(app, '.next/standalone/data/reports.sqlite')
  const db = new Database(file)
  db.exec('CREATE TABLE t (id INTEGER)')
  db.close()
  const result = run('scripts/check-build-folder.ts')
  expect(result.status).toBe(1)
  expect(result.stderr).toContain('.next/standalone/data/reports.sqlite')
})

it('lets a build without a database go on', () => {
  fs.writeFileSync(path.join(app, '.next/standalone/data/notes'), 'x')
  expect(run('scripts/check-build-folder.ts').status).toBe(0)
})

it('puts the public files and the static assets next to the server', () => {
  fs.mkdirSync(path.join(app, 'public'))
  fs.writeFileSync(path.join(app, 'public/logo.svg'), 'logo')
  fs.mkdirSync(path.join(app, '.next/static'))
  fs.writeFileSync(path.join(app, '.next/static/app.css'), 'css')
  expect(run('scripts/assemble-standalone.ts').status).toBe(0)
  const built = path.join(app, '.next/standalone')
  expect(fs.existsSync(path.join(built, 'public/logo.svg'))).toBe(true)
  expect(fs.existsSync(path.join(built, '.next/static/app.css'))).toBe(true)
})
