/** One stored delivery of a webhook endpoint. */
export type WebhookDeliveryRow = {
  id: number
  endpointId: number
  event: string
  /** Last HTTP status, or `error` when no answer came. */
  status: string
  error: string | null
  attempts: number
  deliveredAt: Date
}
