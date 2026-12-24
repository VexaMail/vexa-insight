import type { DmarcRecordAuthResults } from '@/types/dmarc'

import { normalizeDkimResults } from './normalizeDkimResults'
import { readSpfResult } from './readSpfResult'

export function readAuthResults(
  rec: Record<string, unknown>,
  headerFrom: string,
): DmarcRecordAuthResults {
  const authResults = rec['auth_results'] as Record<string, unknown> | undefined
  return {
    spfAuthResult: readSpfResult(authResults?.['spf']),
    dkimAuthResults: normalizeDkimResults(authResults?.['dkim'], headerFrom),
  }
}
