/** A delivery as `GET /api/v1/admin/webhooks/{id}/deliveries` returns it. */
export type WebhookDeliveryPublic = {
  readonly id: number
  readonly event: string
  /** HTTP status of the last attempt, or `error` for a network failure. */
  readonly status: string
  readonly error: string | null
  readonly attempts: number
  /** ISO timestamp. */
  readonly deliveredAt: string
}
