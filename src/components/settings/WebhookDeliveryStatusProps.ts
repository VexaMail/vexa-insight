export type WebhookDeliveryStatusProps = {
  /** ISO timestamp; null when nothing was delivered yet. */
  readonly deliveredAt: string | null
  /** HTTP status, or `error` when no answer came. */
  readonly status: string | null
  readonly error: string | null
  readonly attempts: number | null
}
