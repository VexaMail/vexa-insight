import type { PersistLookupOutcomeInput } from './PersistLookupOutcomeInput'

/**
 * The enrichment columns one lookup writes. A failed lookup records its error
 * and retry schedule but leaves the PTR name and FCrDNS result of the last
 * completed check in place, so a resolver outage does not erase them.
 */
export function buildLookupOutcomeRow({
  now,
  lookup,
  schedule,
}: Omit<PersistLookupOutcomeInput, 'ip'>) {
  const attempt = {
    lookupStatus: lookup.status,
    lastLookupAt: now,
    nextLookupAt: schedule.nextLookupAt,
    lastSuccessAt: schedule.lastSuccessAt,
    lookupError: lookup.error,
    retryCount: schedule.retryCount,
    updatedAt: now,
  }
  if (lookup.status === 'failed') return attempt
  return {
    ...attempt,
    hostname: lookup.hostname,
    fcrdnsStatus: lookup.fcrdnsStatus,
    fcrdnsName: lookup.fcrdnsName,
    fcrdnsCheckedAt: now,
  }
}
