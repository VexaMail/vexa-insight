import type { SenderIdentity, SenderSource } from '@/types/senders'
import { classifySender } from '@/utils/senders'
import { isIP } from 'node:net'
import { listOwnSenders } from './listOwnSenders'
import { toAddressBlockList } from './toAddressBlockList'

/**
 * Names sources for one request: the operator's own servers first, by
 * address, then the sender catalog. Own servers are never matched on reverse
 * DNS, which whoever controls an address can set to any name. When two of
 * them share an address, the one added first names it.
 */
export async function getSenderClassifier(): Promise<
  (source: SenderSource) => SenderIdentity | null
> {
  const own = (await listOwnSenders()).map(({ name, addresses }) => ({
    name,
    addresses: toAddressBlockList(addresses),
  }))
  return (source) => {
    const version = isIP(source.ip)
    const match =
      version === 0
        ? undefined
        : own.find(({ addresses }) =>
            addresses.check(source.ip, version === 6 ? 'ipv6' : 'ipv4'),
          )
    return match
      ? { name: match.name, category: 'own-server', matchedOn: 'address' }
      : classifySender(source)
  }
}
