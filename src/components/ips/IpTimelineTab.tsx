import { InlineErrorBlock } from '@/components/ui'
import type { IpDetailContextProps } from '@/types/ips'
import { IpEventLogs } from './IpEventLogs'
import { IpRdnsChangesPanel } from './IpRdnsChangesPanel'

/**
 * The source's reverse DNS changes above the full event timeline with its
 * search, filters and paging.
 */
export function IpTimelineTab({ ctx }: Readonly<IpDetailContextProps>) {
  return (
    <div className="flex flex-col gap-4">
      <IpRdnsChangesPanel changes={ctx.rdnsChanges} />
      {ctx.logs ? (
        <IpEventLogs
          initialLogs={ctx.logs}
          ip={ctx.ip}
          dateRange={ctx.dateRange}
        />
      ) : (
        <InlineErrorBlock>
          The event timeline is temporarily unavailable.
        </InlineErrorBlock>
      )}
    </div>
  )
}
