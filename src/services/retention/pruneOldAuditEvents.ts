import { auditLog, getDb } from '@/lib/db'
import { retentionCutoff } from '@/utils/retention'
import { lt } from 'drizzle-orm'

/** Deletes audit log entries older than the retention window. */
export function pruneOldAuditEvents(now: Date, days: number): number {
  const cutoff = retentionCutoff(now, days)
  if (cutoff === null) return 0
  return getDb().delete(auditLog).where(lt(auditLog.ts, cutoff)).run().changes
}
