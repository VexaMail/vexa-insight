import { describe, expect, it, vi } from 'vitest'

const getAllowedDomainIds = vi.hoisted(() => vi.fn())
const ROW = { ip: '192.0.2.1' }

vi.mock('@/services/auth', () => ({ getAllowedDomainIds }))
vi.mock('../src/services/snds/listSndsLatestByIp', () => ({
  listSndsLatestByIp: () => [ROW],
}))
vi.mock('../src/services/snds/listSndsStatusRows', () => ({
  listSndsStatusRows: () => [],
}))
vi.mock('../src/services/snds/getSndsConnectionRow', () => ({
  getSndsConnectionRow: () => null,
}))

const { getSndsReputationPanel } =
  await import('../src/services/snds/getSndsReputationPanel')

describe('getSndsReputationPanel', () => {
  it('hides every IP from a user restricted to some domains', async () => {
    getAllowedDomainIds.mockResolvedValue([1])
    expect(await getSndsReputationPanel()).toBeNull()
  })

  it('shows the rows to an unrestricted user', async () => {
    getAllowedDomainIds.mockResolvedValue(null)
    expect(await getSndsReputationPanel()).toEqual({
      rows: [ROW],
      lastSyncFailed: false,
      statusRows: [],
    })
  })
})
