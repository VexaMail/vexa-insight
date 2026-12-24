import { diagnosticsChanges, domainDiagnostics, getDb } from '@/lib/db'
import type { DiagnosticsOverviewCheck } from '@/types/diagnostics'
import { diffDiagnosticsProtocols } from '@/utils/diagnostics'
import { eq } from 'drizzle-orm'

/**
 * Keeps a domain's latest DNS run for the diagnostics index, and what it shows
 * better or worse than the last complete run. A run that ends after a newer
 * one was stored is dropped, or it would record a change that did not happen.
 */
export function storeDiagnosticsOverviewCheck(
  domainId: number,
  check: DiagnosticsOverviewCheck,
  isIncomplete = false,
): void {
  const checkedAt = Math.floor(Date.parse(check.checkedAt) / 1000)
  const protocols = [...check.protocols]
  getDb().transaction((tx) => {
    const stored = tx
      .select()
      .from(domainDiagnostics)
      .where(eq(domainDiagnostics.domainId, domainId))
      .get()
    if (stored && stored.checkedAt > checkedAt) return
    const before = stored?.comparedProtocols ?? null
    const isComparable = check.resolved && !isIncomplete
    const values = {
      checkedAt,
      resolved: check.resolved,
      grade: check.grade,
      percentage: check.percentage,
      protocols,
      comparedProtocols: isComparable ? protocols : before,
    }
    tx.insert(domainDiagnostics)
      .values({ domainId, ...values })
      .onConflictDoUpdate({ target: domainDiagnostics.domainId, set: values })
      .run()
    const changes =
      isComparable && before ? diffDiagnosticsProtocols(before, protocols) : []
    if (changes.length === 0) return
    tx.insert(diagnosticsChanges)
      .values(changes.map((change) => ({ ...change, domainId, checkedAt })))
      .run()
  })
}
