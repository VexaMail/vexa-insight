import { ShieldCheck } from 'lucide-react'
import { CollapsibleSection, ProtocolExplainer, RecordDisplay } from '../shared'
import type { DmarcDetailSectionProps } from './DmarcDetailSectionProps'
import { DmarcExplainedTable } from './DmarcExplainedTable'

export function DmarcDetailSection({
  dns,
  open,
  onToggle,
}: Readonly<DmarcDetailSectionProps>) {
  const inherited = dns.dmarcInherited
  return (
    <CollapsibleSection
      id="dmarc"
      open={open}
      onToggle={onToggle}
      title="DMARC Configuration"
      found={dns.dmarc !== null || Boolean(dns.dmarcInherited)}
      icon={<ShieldCheck className="text-primary h-6 w-6" />}
      helpText="DMARC tells receiving mail servers what to do when messages fail SPF and DKIM alignment checks."
    >
      <RecordDisplay
        label={
          inherited ? `DMARC, inherited from ${inherited.source}` : 'DMARC'
        }
        record={dns.dmarc ?? inherited?.record ?? null}
      />
      <ProtocolExplainer
        title="What this record is for"
        summary="DMARC builds on SPF and DKIM alignment. Start with monitoring, then move to quarantine or reject once you are confident all legitimate senders are covered."
        exampleHost={`_dmarc.${dns.domain}`}
        exampleValue={`v=DMARC1; p=quarantine; rua=mailto:dmarc@${dns.domain}`}
      />

      {dns.dmarcWarnings.length > 0 && (
        <div className="border-danger/30 bg-danger/10 rounded-lg border p-4">
          <h4 className="text-danger mb-2 text-sm font-semibold">
            Issues Found
          </h4>
          <ul className="text-danger list-inside list-disc text-sm">
            {[...new Set(dns.dmarcWarnings)].map((warning) => (
              <li key={warning}>{warning}</li>
            ))}
          </ul>
        </div>
      )}

      {dns.dmarc !== null && <DmarcExplainedTable tags={dns.dmarcTags} />}
    </CollapsibleSection>
  )
}
