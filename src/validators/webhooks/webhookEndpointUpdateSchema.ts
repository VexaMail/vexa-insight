import { webhookEndpointInputSchema } from './webhookEndpointInputSchema'

/** `enabled` drops its default, or an update without it would re-enable. */
export const webhookEndpointUpdateSchema = webhookEndpointInputSchema
  .extend({ enabled: webhookEndpointInputSchema.shape.enabled.unwrap() })
  .partial()
