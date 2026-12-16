import type { DeliveryCheckResult } from '@/types/delivery-check'

/** Starting point for a classified run: no stage attempted yet. */
export const notReachedDeliveryCheckResult: DeliveryCheckResult = {
  connection: 'notReached',
  smtpAcceptance: 'notReached',
  arrival: 'notReached',
  placement: 'notReached',
  latencyMs: null,
}
