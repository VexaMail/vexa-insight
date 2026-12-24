import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui'
import { WEBHOOK_DELIVERY_HISTORY_LIMIT } from '@/constants/notifications'
import { History } from 'lucide-react'
import type { WebhookHistoryButtonProps } from './WebhookHistoryButtonProps'
import { WebhookHistoryList } from './WebhookHistoryList'

/** Opens the latest deliveries of one endpoint. */
export function WebhookHistoryButton({
  endpoint,
}: Readonly<WebhookHistoryButtonProps>) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-9"
          aria-label={`Show the deliveries of ${endpoint.name}`}
        >
          <History />
          <span className="hidden sm:inline">History</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="bg-card border-border flex max-h-[92dvh] max-w-xl flex-col gap-0 overflow-hidden p-0">
        <DialogHeader className="border-border border-b px-5 py-4 pr-12 text-left">
          <DialogTitle className="text-base">
            Deliveries to {endpoint.name}
          </DialogTitle>
          <DialogDescription className="text-xs">
            The last {WEBHOOK_DELIVERY_HISTORY_LIMIT} events sent, newest first.
          </DialogDescription>
        </DialogHeader>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
          <WebhookHistoryList endpointId={endpoint.id} />
        </div>
      </DialogContent>
    </Dialog>
  )
}
