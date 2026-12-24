import { CopyIconButton } from '@/components/ui'
import type { DmarcRecordLineProps } from './DmarcRecordLineProps'

/** The DMARC record receivers apply to the domain, its own or a parent's. */
export function DmarcRecordLine({
  domainName,
  record,
  inherited,
}: Readonly<DmarcRecordLineProps>) {
  return (
    <div className="border-border flex items-start gap-2 border-b px-4 py-3">
      <code className="text-foreground min-w-0 flex-1 font-mono text-xs break-all">
        {record ?? `No DMARC record at _dmarc.${domainName}`}
        {inherited ? (
          <span className="text-muted-foreground block">
            Inherited from {inherited.source}: {inherited.record}
          </span>
        ) : null}
      </code>
      {record ? <CopyIconButton value={record} label="DMARC record" /> : null}
    </div>
  )
}
