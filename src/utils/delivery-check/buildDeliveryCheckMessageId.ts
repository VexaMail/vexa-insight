import {
  deliveryCheckHostnamePattern,
  deliveryCheckMessageIdPrefix,
  deliveryCheckRunIdPattern,
} from '@/constants/delivery-check'

/**
 * Message-ID for a run: `<vexa-delivery-check.{runId}@{senderDomain}>`.
 * @throws when the run ID is not a lowercase UUID or the domain is not a
 *   plain hostname, so configuration can never inject header content
 */
export function buildDeliveryCheckMessageId(
  runId: string,
  senderDomain: string,
): string {
  if (!deliveryCheckRunIdPattern.test(runId)) {
    throw new Error('Delivery-check run ID must be a lowercase UUID')
  }
  if (!deliveryCheckHostnamePattern.test(senderDomain)) {
    throw new Error('Delivery-check sender domain must be a plain hostname')
  }
  return `<${deliveryCheckMessageIdPrefix}${runId}@${senderDomain.toLowerCase()}>`
}
