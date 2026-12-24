import { RETENTION_NOW } from './retentionNow'

/** Empties what the retention prune reads and adds one domain and one IP. */
export async function resetRetentionTables() {
  const db = await import('@/lib/db')
  const d = db.getDb()
  d.delete(db.normalizedEvents).run()
  d.delete(db.eventRollupDaily).run()
  d.delete(db.rawReports).run()
  d.delete(db.tlsReports).run()
  d.delete(db.forensicReports).run()
  d.delete(db.processedMessages).run()
  d.delete(db.auditLog).run()
  d.delete(db.imapAccounts).run()
  d.delete(db.domains).run()
  d.delete(db.ipAddresses).run()
  d.insert(db.domains)
    .values({
      id: 1,
      name: 'example.com',
      createdAt: RETENTION_NOW,
      updatedAt: RETENTION_NOW,
    })
    .run()
  d.insert(db.ipAddresses)
    .values({
      id: 1,
      ip: '192.0.2.1',
      firstSeenAt: RETENTION_NOW,
      lastSeenAt: RETENTION_NOW,
      createdAt: RETENTION_NOW,
      updatedAt: RETENTION_NOW,
    })
    .run()
}
