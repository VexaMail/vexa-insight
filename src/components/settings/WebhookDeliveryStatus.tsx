import { StatusPill } from '@/components/ui'
import { formatRelativeDate } from '@/utils/format'
import { webhookDeliveryTone } from '@/utils/settings'
import { Check, X } from 'lucide-react'
import type { WebhookDeliveryStatusProps } from './WebhookDeliveryStatusProps'

/** One delivery: HTTP status, when, attempts and the error. */
export function WebhookDeliveryStatus({
  deliveredAt,
  status,
  error,
  attempts,
}: Readonly<WebhookDeliveryStatusProps>) {
  if (deliveredAt === null) {
    return (
      <StatusPill tone="unknown" dot>
        No delivery yet
      </StatusPill>
    )
  }
  const tone = webhookDeliveryTone(status)
  const when = formatRelativeDate(Date.parse(deliveredAt) / 1000)
  const tries = attempts ?? 1
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-xs">
      <StatusPill
        tone={tone}
        variant="solid"
        icon={tone === 'success' ? <Check /> : <X />}
        {...(error === null ? {} : { title: error })}
      >
        <span className="font-mono">
          {status === 'error' ? 'Failed' : `HTTP ${status ?? '?'}`}
        </span>
      </StatusPill>
      <span className="text-muted-foreground" title={deliveredAt}>
        {when.relative} · {tries} attempt{tries === 1 ? '' : 's'}
      </span>
      {error ? (
        <span className="text-danger min-w-0 truncate font-mono" title={error}>
          {error}
        </span>
      ) : null}
    </div>
  )
}
