import { expect, it, vi } from 'vitest'
import { setupTestDb } from './setup/setupTestDb'

it('stops applying the environment once the recovery CLI made an account', async () => {
  setupTestDb()
  vi.stubEnv('SECRET_KEY', 'k'.repeat(40))
  vi.stubEnv('INGESTION_DAYS_BACK', '30')
  const { appSettings, getDb, runMigrations } = await import('@/lib/db')
  runMigrations()
  const { getSettingsRow, seedSettingsFromEnv } =
    await import('../src/services/settings-store')
  const daysBack = () => getSettingsRow()?.ingestionDaysBack
  const save = (ingestionDaysBack: number) =>
    getDb().update(appSettings).set({ ingestionDaysBack }).run()

  save(7)
  seedSettingsFromEnv()
  expect(daysBack()).toBe(30)

  const { createAdminAccount } = await import('../src/services/recovery')
  await createAdminAccount('admin@example.com', 'Str0ngPass!23')
  save(90)
  seedSettingsFromEnv()
  expect(daysBack()).toBe(90)
  vi.unstubAllEnvs()
})
