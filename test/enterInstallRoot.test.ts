import { enterInstallRoot } from '@/lib/enterInstallRoot'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'

let root = ''
const chdir = vi.fn()

beforeEach(() => {
  root = fs.mkdtempSync(path.join(os.tmpdir(), 'install-root-'))
  // Worker threads cannot change directory, so the calls are observed.
  vi.spyOn(process, 'chdir').mockImplementation(chdir)
})
afterEach(() => {
  vi.restoreAllMocks()
  chdir.mockReset()
  fs.rmSync(root, { recursive: true, force: true })
})

const startIn = (folder: string) => {
  const cwd = path.join(root, folder)
  fs.mkdirSync(cwd, { recursive: true })
  vi.spyOn(process, 'cwd').mockReturnValue(cwd)
  return cwd
}

const addMigrations = () => {
  fs.mkdirSync(path.join(root, 'drizzle/meta'), { recursive: true })
  fs.writeFileSync(path.join(root, 'drizzle/meta/_journal.json'), '{}')
}

it('leaves the build folder, which the next build deletes', () => {
  addMigrations()
  startIn('.next/standalone')
  expect(enterInstallRoot()).toBe(root)
  expect(chdir).toHaveBeenCalledWith(root)
})

it('stays in a standalone build that was copied without the project', () => {
  const cwd = startIn('.next/standalone')
  expect(enterInstallRoot()).toBe(cwd)
  expect(chdir).not.toHaveBeenCalled()
})

it('stays in any other folder', () => {
  addMigrations()
  const cwd = startIn('app')
  expect(enterInstallRoot()).toBe(cwd)
  expect(chdir).not.toHaveBeenCalled()
})
