'use client'

import { useDiagnosticsSections } from '@/hooks/diagnostics'
import { BimiDetailSection } from '../bimi/BimiDetailSection'
import { MailServersPanel } from '../mail-servers/MailServersPanel'
import { MtaStsDetailSection } from '../mtasts/MtaStsDetailSection'
import { TlsRptDetailSection } from '../tlsrpt/TlsRptDetailSection'
import type { TransportTabProps } from './TransportTabProps'

/** Inbound transport security and reporting, kept apart from sender auth. */
export function TransportTab({
  dns,
  domainId,
  mailServers,
}: Readonly<TransportTabProps>) {
  const { getSectionProps } = useDiagnosticsSections()
  return (
    <>
      <MailServersPanel domainId={domainId} stored={mailServers} />
      <MtaStsDetailSection dns={dns} {...getSectionProps('mta-sts')} />
      <TlsRptDetailSection dns={dns} {...getSectionProps('tls-rpt')} />
      <BimiDetailSection dns={dns} {...getSectionProps('bimi')} />
    </>
  )
}
