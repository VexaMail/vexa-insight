import { beforeEach, describe, expect, it, vi } from 'vitest'

const completeInstall = vi.hoisted(() => vi.fn())
vi.mock('../src/services/install/completeInstall', () => ({ completeInstall }))

const { completeInstallWithToken } =
  await import('../src/services/install/completeInstallWithToken')
const { getInstallToken } =
  await import('../src/services/install/getInstallToken')
const { setInstallTokenForBoot } =
  await import('../src/services/install/setInstallTokenForBoot')

const TOKEN = 'boot-token'
const payload = { adminEmail: 'a@example.com', adminPassword: 'placeholder' }

describe('completeInstallWithToken', () => {
  beforeEach(() => {
    setInstallTokenForBoot(TOKEN)
  })

  it('spends the token before the installation starts', async () => {
    completeInstall.mockImplementation(() => {
      expect(getInstallToken()).not.toBe(TOKEN)
    })
    await completeInstallWithToken(TOKEN, payload, true)
    expect(completeInstall).toHaveBeenCalledOnce()
  })

  it('gives the token back when the installation fails', async () => {
    completeInstall.mockRejectedValue(new Error('disk full'))
    await expect(
      completeInstallWithToken(TOKEN, payload, true),
    ).rejects.toThrow('disk full')
    expect(getInstallToken()).toBe(TOKEN)
  })
})
