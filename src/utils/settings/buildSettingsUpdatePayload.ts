import type { SettingsFormState } from '@/types/settings'
import { pickRetentionSettings } from '@/utils/retention'
import { toImapAccountPayload } from './toImapAccountPayload'

/** Body of PUT /api/v1/admin/settings. */
export function buildSettingsUpdatePayload(
  form: SettingsFormState,
): Record<string, unknown> {
  const payload: Record<string, unknown> = {
    projectName: form.projectName,
    imapAccounts: form.imapAccounts.map(toImapAccountPayload),
    ingestionIntervalMinutes: form.ingestionIntervalMinutes,
    ingestionDaysBack: form.ingestionDaysBack,
    ingestionIncludeTrash: form.ingestionIncludeTrash,
    ingestionIncludeAllFolders: form.ingestionIncludeAllFolders,
    backendCorsOrigins: form.backendCorsOrigins,
    environment: form.environment,
    ipHostnameLookupEnabled: form.ipHostnameLookupEnabled,
    ipHostnameRefreshIntervalHours: form.ipHostnameRefreshIntervalHours,
    ipHostnameTimeoutMs: form.ipHostnameTimeoutMs,
    ipHostnameMaxRetries: form.ipHostnameMaxRetries,
    ipHostnameRetryBackoffMinutes: form.ipHostnameRetryBackoffMinutes,
    ipHostnameBatchSize: form.ipHostnameBatchSize,
    ipHostnameManualRefreshEnabled: form.ipHostnameManualRefreshEnabled,
    ipHostnameAllowPrivateIps: form.ipHostnameAllowPrivateIps,
    ipHostnameNegativeCacheHours: form.ipHostnameNegativeCacheHours,
    ...pickRetentionSettings(form),
  }
  return payload
}
