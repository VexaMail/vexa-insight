export const webhookDeliverySchema = {
  type: 'object',
  properties: {
    id: { type: 'integer' },
    endpointId: { type: 'integer' },
    event: { type: 'string' },
    status: {
      type: 'string',
      description: 'Last HTTP status, or `error` when no answer came.',
    },
    error: { type: 'string', nullable: true },
    attempts: { type: 'integer' },
    deliveredAt: { type: 'string', format: 'date-time' },
  },
}
