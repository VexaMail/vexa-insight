import { getAllowedDomainNames } from '@/services/auth'
import type { AlertRule } from '@/types/alerts'
import { listAlertRules } from './listAlertRules'

/** The rules without the ones set for a domain the caller may not see. */
export async function listVisibleAlertRules(): Promise<AlertRule[]> {
  const rules = await listAlertRules()
  const allowed = await getAllowedDomainNames()
  if (allowed === null) return rules
  return rules.filter(
    ({ domainName }) => domainName === null || allowed.has(domainName),
  )
}
