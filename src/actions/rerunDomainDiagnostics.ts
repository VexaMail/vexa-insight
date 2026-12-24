'use server'

import { requireActionPermission } from '@/services/auth'
import { forgetDomainDnsRun } from '@/services/diagnostics'
import { getDomainByName } from '@/services/reports'
import { refresh } from 'next/cache'

/** Forgets the domain's last DNS run and renders the page with a new one. */
export async function rerunDomainDiagnostics(
  domainName: string,
): Promise<void> {
  await requireActionPermission('reports:read')
  const domain = await getDomainByName(domainName)
  if (domain) forgetDomainDnsRun(domain.name)
  refresh()
}
