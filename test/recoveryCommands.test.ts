import Database from 'better-sqlite3'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { setupTestDb } from './setup/setupTestDb'

/**
 * The README's only account-recovery path is this CLI, and a self-hosted
 * deployment reaches for it precisely when the app will not let anyone in. It
 * runs in a terminal, so nothing it touches may depend on a request scope.
 */
describe('recovery commands', () => {
  const USERNAME = 'admin@example.com'
  const PASSWORD = 'Str0ngPass!23'

  const readUser = async (username: string) => {
    const { findUserByUsername } = await import('@/services/auth')
    return findUserByUsername(username)
  }

  beforeAll(async () => {
    setupTestDb()
    const { runMigrations } = await import('@/lib/db')
    runMigrations()
    // Load the service graph here, where the hook timeout applies, so the
    // first test does not pay a cold import on a busy machine.
    await import('@/services/recovery')
    await import('@/services/users')
    await import('@/services/auth')
  })

  beforeEach(async () => {
    const { auditLog, getDb, sessions, users } = await import('@/lib/db')
    const db = getDb()
    await db.delete(auditLog)
    await db.delete(sessions)
    await db.delete(users)
  })

  it('creates an admin and refuses to create it twice', async () => {
    const { createAdminAccount } = await import('@/services/recovery')

    await createAdminAccount(USERNAME, PASSWORD)

    expect((await readUser(USERNAME))?.role).toBe('admin')
    await expect(createAdminAccount(USERNAME, PASSWORD)).rejects.toThrow(
      /already exists/,
    )
  })

  it('refuses a password shorter than the app allows', async () => {
    const { createAdminAccount, resetAccountPassword } =
      await import('@/services/recovery')

    await expect(createAdminAccount(USERNAME, 'short')).rejects.toThrow(
      /at least 8/,
    )
    await createAdminAccount(USERNAME, PASSWORD)
    await expect(resetAccountPassword(USERNAME, 'short')).rejects.toThrow(
      /at least 8/,
    )
  })

  it('leaves an audit row for every account change', async () => {
    const {
      createAdminAccount,
      deleteEveryUser,
      promoteAccountToAdmin,
      resetAccountPassword,
    } = await import('@/services/recovery')
    const { createUser } = await import('@/services/users')
    const { auditLog, getDb } = await import('@/lib/db')
    await createAdminAccount(USERNAME, PASSWORD)
    await resetAccountPassword(USERNAME, 'An0therPass!45')
    await createUser({ username: 'second@example.com', password: PASSWORD })
    await promoteAccountToAdmin('second@example.com')
    await deleteEveryUser()

    const rows = await getDb().select().from(auditLog)
    expect(rows.map((row) => row.action)).toEqual([
      'user.created',
      'auth.sessions.revoked',
      'user.role.changed',
      'user.deleted',
      'user.deleted',
    ])
    for (const row of rows) expect(row.metadata).toContain('recovery-cli')
  })

  it('replaces the password and ends the account sessions', async () => {
    const { createAdminAccount, resetAccountPassword } =
      await import('@/services/recovery')
    const { getDb, sessions } = await import('@/lib/db')
    const id = await createAdminAccount(USERNAME, PASSWORD)
    await getDb()
      .insert(sessions)
      .values({
        id: 'live-session',
        userId: id,
        expiresAt: new Date('2099-01-01T00:00:00Z'),
      })
    const before = (await readUser(USERNAME))?.passwordHash

    await resetAccountPassword(USERNAME, 'An0therPass!45')

    expect((await readUser(USERNAME))?.passwordHash).not.toBe(before)
    expect(await getDb().select().from(sessions)).toEqual([])
  })

  it('promotes an existing user and stays quiet on a repeat', async () => {
    const { promoteAccountToAdmin } = await import('@/services/recovery')
    const { createUser } = await import('@/services/users')
    await createUser({ username: USERNAME, password: PASSWORD, role: 'user' })

    await promoteAccountToAdmin(USERNAME)
    await promoteAccountToAdmin(USERNAME)

    expect((await readUser(USERNAME))?.role).toBe('admin')
  })

  it('reports a missing account rather than creating one', async () => {
    const { promoteAccountToAdmin, resetAccountPassword } =
      await import('@/services/recovery')

    await expect(promoteAccountToAdmin('ghost@example.com')).rejects.toThrow(
      /not found/,
    )
    await expect(
      resetAccountPassword('ghost@example.com', PASSWORD),
    ).rejects.toThrow(/not found/)
  })

  it('deletes every account so /install unlocks', async () => {
    const { createAdminAccount, deleteEveryUser } =
      await import('@/services/recovery')
    const { getDb, users } = await import('@/lib/db')
    await createAdminAccount(USERNAME, PASSWORD)
    await createAdminAccount('second@example.com', PASSWORD)

    expect(await deleteEveryUser()).toBe(2)
    expect(await getDb().select().from(users)).toEqual([])
  })

  it('copies the database to the given path, readable by its owner', async () => {
    const { createAdminAccount, runRecoveryCommand } =
      await import('@/services/recovery')
    await createAdminAccount(USERNAME, PASSWORD)
    const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'recovery-backup-'))
    const copy = path.join(folder, 'copy.db')
    try {
      expect(await runRecoveryCommand(['backup', copy])).toContain(copy)
      const db = new Database(copy, { readonly: true })
      const names = db.prepare('SELECT username FROM users').pluck().all()
      db.close()
      expect(names).toEqual([USERNAME])
      expect(fs.statSync(copy).mode & 0o777).toBe(0o600)
    } finally {
      fs.rmSync(folder, { recursive: true, force: true })
    }
  })
})
