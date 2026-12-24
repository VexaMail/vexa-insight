import type { TlsReportPolicy } from '@/types/tlsrpt'
import { isPlausibleMessageCount } from '@/utils/dmarc'

/**
 * Throws when the session counts of one report, summaries and failure details
 * together, pass the limit of a plausible report.
 */
export function assertTlsReportCounts(
  policies: readonly TlsReportPolicy[],
): void {
  const counts = policies.flatMap((policy) => [
    policy.successfulSessionCount,
    policy.failedSessionCount,
    ...policy.failureDetails.map((detail) => detail.failedSessionCount),
  ])
  if (!isPlausibleMessageCount(counts)) {
    throw new RangeError('Invalid TLS-RPT: invalid session count')
  }
}
