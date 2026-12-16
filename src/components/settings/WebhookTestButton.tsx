import { Button } from '@/components/ui'
import { Send } from 'lucide-react'
import type { WebhookTestButtonProps } from './WebhookTestButtonProps'

/**
 * Sends `test.ping` to this endpoint only; the button is off unless it is
 * enabled and subscribed to that event.
 */
export function WebhookTestButton({
  endpoint,
  busy,
  onTest,
}: Readonly<WebhookTestButtonProps>) {
  const ready = endpoint.enabled && endpoint.events.includes('test.ping')
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      className="h-9"
      disabled={busy || !ready}
      onClick={onTest}
      title={
        ready
          ? 'Send test.ping to this endpoint'
          : 'Enable the endpoint and subscribe it to test.ping to send a test'
      }
      aria-label={`Send a test event to ${endpoint.name}`}
    >
      <Send />
      <span className="hidden sm:inline">Test</span>
    </Button>
  )
}
