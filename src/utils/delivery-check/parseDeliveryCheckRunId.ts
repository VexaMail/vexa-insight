import {
  deliveryCheckMessageIdPrefix,
  deliveryCheckMessageIdShape,
  deliveryCheckRunIdPattern,
} from '@/constants/delivery-check'

/**
 * Run ID from a received Message-ID, or null when the header is not exactly a
 * delivery-check identifier.
 */
export function parseDeliveryCheckRunId(messageId: string): string | null {
  const match = deliveryCheckMessageIdShape.exec(messageId.trim())
  const localPart = match?.[1]
  if (!localPart?.startsWith(deliveryCheckMessageIdPrefix)) return null
  const runId = localPart.slice(deliveryCheckMessageIdPrefix.length)
  return deliveryCheckRunIdPattern.test(runId) ? runId : null
}
