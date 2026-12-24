import { INSTALL_SETTINGS_REFUSED_MESSAGE } from '@/constants/install'
import type { InstallPayload } from '@/types/install'
import { hasInstallSettings } from './hasInstallSettings'
import { isJsonObject } from './isJsonObject'
import { validateAdmin } from './validateAdmin'
import { validateSettings } from './validateSettings'

/**
 * Validates request body for POST /api/install.
 * If isPartial is false, requires imapAccounts with at least one valid account.
 * Otherwise only the administrator is created, so settings are refused: storing
 * none of them and answering success would hide that.
 */
function validateInstallBody(
  body: unknown,
  isPartial: boolean = false,
): { ok: true; payload: InstallPayload } | { ok: false; message: string } {
  if (!isJsonObject(body)) {
    return { ok: false, message: 'Invalid body' }
  }
  const o = body

  const adminResult = validateAdmin(o)
  if ('error' in adminResult) return { ok: false, message: adminResult.error }

  const payload: InstallPayload = {
    adminEmail: adminResult.adminEmail,
    adminPassword: adminResult.adminPassword,
  }

  if (isPartial && hasInstallSettings(o)) {
    return { ok: false, message: INSTALL_SETTINGS_REFUSED_MESSAGE }
  }
  if (!isPartial) {
    const settingsResult = validateSettings(o)
    if ('error' in settingsResult)
      return { ok: false, message: settingsResult.error }

    payload.imapAccounts = settingsResult.imapAccounts
    if (settingsResult.ingestionIntervalMinutes !== undefined) {
      payload.ingestionIntervalMinutes = settingsResult.ingestionIntervalMinutes
    }
    payload.ingestionDaysBack = settingsResult.ingestionDaysBack
  }

  return { ok: true, payload }
}

export { validateInstallBody }
