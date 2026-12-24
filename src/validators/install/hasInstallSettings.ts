import { INSTALL_SETTINGS_FIELDS } from '@/constants/install'

/** Whether an install body carries mailboxes or ingestion defaults. */
export function hasInstallSettings(body: Record<string, unknown>): boolean {
  return INSTALL_SETTINGS_FIELDS.some((field) => body[field] != null)
}
