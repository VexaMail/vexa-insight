import { getDb, ipHostnameEnrichments } from '@/lib/db'
import { toUnixSeconds } from '@/utils/dates'
import { detectRdnsChange } from '@/utils/ips'
import { eq } from 'drizzle-orm'
import { computeLookupSchedule } from './computeLookupSchedule'
import { persistLookupOutcome } from './persistLookupOutcome'
import type { PersistLookupOutcomeInput } from './PersistLookupOutcomeInput'
import { previousRdnsCheckState } from './previousRdnsCheckState'
import { recordRdnsChange } from './recordRdnsChange'

/**
 * Stores a check with its retry schedule and, when it completed and differs
 * from the previous completed one, a history entry. One transaction: an
 * outcome saved without its entry would lose the change for good.
 */
export function persistRdnsCheck({
  ip,
  now,
  lookup,
}: Omit<PersistLookupOutcomeInput, 'schedule'>): void {
  getDb().transaction((tx) => {
    const existing = tx
      .select()
      .from(ipHostnameEnrichments)
      .where(eq(ipHostnameEnrichments.ip, ip))
      .get()
    const schedule = computeLookupSchedule({
      status: lookup.status,
      now,
      previousRetryCount: existing?.retryCount ?? 0,
      previousSuccessAt: existing?.lastSuccessAt ?? null,
    })
    persistLookupOutcome(tx, { ip, now, lookup, schedule })
    if (!lookup.fcrdnsStatus) return
    const change = detectRdnsChange(previousRdnsCheckState(existing), {
      hostname: lookup.hostname,
      fcrdnsStatus: lookup.fcrdnsStatus,
    })
    if (change) {
      recordRdnsChange(tx, ip, { ...change, observedAt: toUnixSeconds(now) })
    }
  })
}
