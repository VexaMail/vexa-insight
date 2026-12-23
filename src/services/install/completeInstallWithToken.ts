import type { InstallPayload } from '@/types/install'
import { clearInstallToken } from './clearInstallToken'
import { completeInstall } from './completeInstall'
import { setInstallTokenForBoot } from './setInstallTokenForBoot'

/**
 * Spends the install token before installing, so a concurrent request cannot use
 * it too, and gives it back when the installation fails.
 */
export async function completeInstallWithToken(
  token: string,
  payload: InstallPayload,
  isPartial: boolean,
): Promise<void> {
  clearInstallToken()
  try {
    await completeInstall(payload, isPartial)
  } catch (err) {
    setInstallTokenForBoot(token)
    throw err
  }
}
