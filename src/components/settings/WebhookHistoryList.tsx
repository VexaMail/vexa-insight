'use client'

import { WEBHOOKS_API_PATH } from '@/constants/settings'
import { useAdminCollection } from '@/hooks/settings'
import type { WebhookDeliveryPublic } from '@/types/settings'
import { AdminListNotice } from './AdminListNotice'
import { ListEmptyState } from './ListEmptyState'
import { WebhookDeliveryStatus } from './WebhookDeliveryStatus'
import type { WebhookHistoryListProps } from './WebhookHistoryListProps'

/** The stored deliveries of one endpoint, loaded when it is shown. */
export function WebhookHistoryList({
  endpointId,
}: Readonly<WebhookHistoryListProps>) {
  const { items, loading, error } = useAdminCollection<WebhookDeliveryPublic>(
    `${WEBHOOKS_API_PATH}/${String(endpointId)}/deliveries`,
  )
  if (error !== null) return <AdminListNotice notice={null} error={error} />
  if (items.length === 0) {
    return (
      <ListEmptyState
        loading={loading}
        loadingLabel="Loading deliveries…"
        title="No delivery yet"
        hint="Each event sent to this endpoint is listed here with its answer."
      />
    )
  }
  return (
    <ul className="divide-border divide-y">
      {items.map((delivery) => (
        <li key={delivery.id} className="space-y-1.5 py-3 first:pt-0 last:pb-0">
          <p className="text-foreground font-mono text-xs">{delivery.event}</p>
          <WebhookDeliveryStatus
            deliveredAt={delivery.deliveredAt}
            status={delivery.status}
            error={delivery.error}
            attempts={delivery.attempts}
          />
        </li>
      ))}
    </ul>
  )
}
