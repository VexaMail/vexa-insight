import { APP_VERSION } from '@/constants/app'
import { getUpdateStatus } from '@/services/updates'
import { expect, it, vi } from 'vitest'

vi.mock('../src/services/updates/getUpdateStateRow', () => ({
  getUpdateStateRow: () => ({
    enabled: false,
    currentVersion: '0.0.1',
    latestVersion: APP_VERSION,
  }),
}))

it('compares with the version running, not the one last checked', () => {
  expect(getUpdateStatus()).toMatchObject({
    currentVersion: APP_VERSION,
    updateAvailable: false,
  })
})
