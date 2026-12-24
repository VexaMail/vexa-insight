import type { DkimVersion } from '@/types/diagnostics'

/** The v= tag of a DKIM record and the error when it is not DKIM1. */
export function parseDkimVersion(record: string): DkimVersion {
  const versionMatch = /(?:^|;)\s*v\s*=\s*([^;]*)/.exec(record)
  const version = versionMatch?.[1]?.trim() ?? null
  const error =
    version !== null && version !== 'DKIM1'
      ? `Invalid version: "${version}". Expected "DKIM1".`
      : null
  return { version, error }
}
