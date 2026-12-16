import { deliveryCheckHostnamePattern } from '@/constants/delivery-check'
import type { DeliveryCheckPair } from '@/types/delivery-check'
import { domainOfAddress } from './domainOfAddress'

/**
 * Fails closed: a pair runs only when enabled, approved by the owner and both
 * addresses sit on plain hostnames.
 */
export function isDeliveryCheckPairRunnable(pair: DeliveryCheckPair): boolean {
  if (!pair.enabled || pair.ownerApprovedAt === null) return false
  return [pair.senderAddress, pair.receivingMailbox].every((address) => {
    const domain = domainOfAddress(address)
    return domain !== null && deliveryCheckHostnamePattern.test(domain)
  })
}
