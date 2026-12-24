'use client'

import { useIpEventLogs } from '@/hooks/ips'
import { ipSectionFilterKey, isIpLogsQueryFiltered } from '@/utils/ips'
import { IpDetailEmptyState } from './IpDetailEmptyState'
import { IpDetailSection } from './IpDetailSection'
import type { IpEventLogsProps } from './IpEventLogsProps'
import { IpEventLogsToolbar } from './IpEventLogsToolbar'
import { IpEventTimelineItem } from './IpEventTimelineItem'
import { IpListFooter } from './IpListFooter'

export function IpEventLogs({ initialLogs, ip, dateRange }: IpEventLogsProps) {
  const {
    logs,
    query,
    isLoading,
    hasFailed,
    hasMore,
    handleQueryChange,
    handleLoadMore,
  } = useIpEventLogs({ initialLogs, ip, dateRange })

  const isFiltered = isIpLogsQueryFiltered(query)

  return (
    <IpDetailSection
      title="Event timeline"
      toolbar={
        <IpEventLogsToolbar
          key={ipSectionFilterKey(ip, dateRange)}
          query={query}
          onChange={handleQueryChange}
        />
      }
    >
      {logs.length === 0 && !hasFailed ? (
        <IpDetailEmptyState
          message={
            isFiltered
              ? 'No event matches these filters.'
              : 'No recent event records were found for this IP.'
          }
        />
      ) : (
        <ol className="border-border relative ml-3 space-y-5 border-l pb-1">
          {logs.map((row) => (
            <IpEventTimelineItem key={row.eventId} row={row} />
          ))}
        </ol>
      )}

      <IpListFooter
        hasFailed={hasFailed}
        hasMore={hasMore}
        isLoading={isLoading}
        label="Load older events"
        onLoadMore={handleLoadMore}
      />
    </IpDetailSection>
  )
}
