import { MAIL_SERVER_LIMIT } from '@/constants/mail-servers'
import { getDb, mailServerChecks } from '@/lib/db'
import { listMailServers } from '@/services/diagnostics'
import type { MailServersReport } from '@/types/mail-servers'
import { checkMailServer } from './checkMailServer'

/**
 * Tests the mail servers a domain publishes now and keeps the result. Null,
 * with the last one kept, when DNS did not say which they are.
 */
export async function runMailServersCheck(
  domainId: number,
  domainName: string,
): Promise<MailServersReport | null> {
  const hosts = await listMailServers(domainName)
  if (hosts === null) return null
  const checkedAt = Math.floor(Date.now() / 1000)
  const servers = await Promise.all(
    hosts.slice(0, MAIL_SERVER_LIMIT).map(checkMailServer),
  )
  const skipped = Math.max(0, hosts.length - MAIL_SERVER_LIMIT)
  const values = { checkedAt, servers, skipped }
  getDb()
    .insert(mailServerChecks)
    .values({ domainId, ...values })
    .onConflictDoUpdate({ target: mailServerChecks.domainId, set: values })
    .run()
  return { ...values, checkedAt: new Date(checkedAt * 1000).toISOString() }
}
