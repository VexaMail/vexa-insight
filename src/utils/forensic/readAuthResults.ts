import type { AuthResultSummary } from '@/types/forensic'
import { readAuthResult } from './readAuthResult'

/** The SPF, DKIM and DMARC results of an Authentication-Results value. */
export function readAuthResults(authResults: string | null): AuthResultSummary {
  return {
    spfResult: readAuthResult(authResults, 'spf'),
    dkimResult: readAuthResult(authResults, 'dkim'),
    dmarcResult: readAuthResult(authResults, 'dmarc'),
  }
}
