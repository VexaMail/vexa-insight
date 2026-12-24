import { ForensicReportsSection } from '@/components/forensic'
import { TlsReportsSection } from '@/components/tlsrpt'
import type { DomainTransportTabProps } from './DomainTransportTabProps'

/** SMTP TLS reports and DMARC failure reports of the domain. */
export function DomainTransportTab({
  domainId,
  domainName,
  data,
}: Readonly<DomainTransportTabProps>) {
  return (
    <div className="space-y-4">
      <TlsReportsSection
        domainId={domainId}
        domainName={domainName}
        {...data.tls}
      />
      <ForensicReportsSection domainId={domainId} rows={data.forensic} />
    </div>
  )
}
