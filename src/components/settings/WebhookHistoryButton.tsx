import { WEBHOOK_DELIVERY_HISTORY_LIMIT } from '@/constants/notifications'
import { HistoryDialogButton } from './HistoryDialogButton'
import type { WebhookHistoryButtonProps } from './WebhookHistoryButtonProps'
import { WebhookHistoryList } from './WebhookHistoryList'

/** Opens the latest deliveries of one endpoint. */
export function WebhookHistoryButton({
  endpoint,
}: Readonly<WebhookHistoryButtonProps>) {
  return (
    <HistoryDialogButton
      label={`Show the deliveries of ${endpoint.name}`}
      title={`Deliveries to ${endpoint.name}`}
      description={`The last ${String(WEBHOOK_DELIVERY_HISTORY_LIMIT)} events sent, newest first.`}
    >
      <WebhookHistoryList endpointId={endpoint.id} />
    </HistoryDialogButton>
  )
}
