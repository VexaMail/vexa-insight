'use client'

import { Panel } from '@/components/ui'
import { useGeneratorFields } from '@/hooks/diagnostics'
import { spfOptionsFromFields } from '@/utils/diagnostics'
import { buildSpfRecord } from '@/utils/record-generator'
import { Send } from 'lucide-react'
import { RecordPreview } from './RecordPreview'
import { SpfDroppedTerms } from './SpfDroppedTerms'
import { SpfGeneratorForm } from './SpfGeneratorForm'
import type { SpfGeneratorProps } from './SpfGeneratorProps'
import { SpfPlanner } from './SpfPlanner'

export function SpfGenerator({
  domain,
  domainId,
  prefill,
}: Readonly<SpfGeneratorProps>) {
  const fields = useGeneratorFields(prefill.fields)
  const record = buildSpfRecord(spfOptionsFromFields(fields.values))
  return (
    <Panel
      icon={<Send />}
      title="SPF"
      description="The servers allowed to send as the domain, within 10 DNS lookups."
    >
      <div className="space-y-4">
        <SpfGeneratorForm {...fields} />
        <SpfDroppedTerms terms={prefill.unsupported} />
        <RecordPreview kind="TXT" host={domain} value={record} />
        {/* A count holds for the record it was made for, so a new one starts over. */}
        <SpfPlanner key={record} domainId={domainId} record={record} />
      </div>
    </Panel>
  )
}
