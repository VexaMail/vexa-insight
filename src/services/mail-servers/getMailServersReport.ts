import { getDb, mailServerChecks } from '@/lib/db'
import type { MailServersReport } from '@/types/mail-servers'
import { eq } from 'drizzle-orm'

/** The stored test of a domain's mail servers; null when none was run. */
export function getMailServersReport(
  domainId: number,
): MailServersReport | null {
  const row = getDb()
    .select()
    .from(mailServerChecks)
    .where(eq(mailServerChecks.domainId, domainId))
    .get()
  return row
    ? {
        checkedAt: new Date(row.checkedAt * 1000).toISOString(),
        servers: row.servers,
        skipped: row.skipped,
      }
    : null
}
