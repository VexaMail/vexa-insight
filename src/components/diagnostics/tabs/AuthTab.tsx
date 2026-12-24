'use client'

import { useDiagnosticsSections } from '@/hooks/diagnostics'
import { DkimDetailSection } from '../dkim/DkimDetailSection'
import { DmarcDetailSection } from '../dmarc/DmarcDetailSection'
import { SpfDetailSection } from '../spf/SpfDetailSection'
import { SpfLookupTreeSection } from '../spf/SpfLookupTreeSection'
import { SpfSenderCheck } from '../spf/SpfSenderCheck'
import type { AuthTabProps } from './AuthTabProps'

/** What decides DMARC for outgoing mail: the policy, SPF and DKIM. */
export function AuthTab({ dns, domainId }: Readonly<AuthTabProps>) {
  const { getSectionProps } = useDiagnosticsSections()
  return (
    <>
      <DmarcDetailSection dns={dns} {...getSectionProps('dmarc')} />
      <SpfDetailSection dns={dns} {...getSectionProps('spf')} />
      <SpfLookupTreeSection dns={dns} {...getSectionProps('spf-tree')} />
      <SpfSenderCheck key={domainId} domain={dns.domain} domainId={domainId} />
      <DkimDetailSection dns={dns} {...getSectionProps('dkim')} />
    </>
  )
}
