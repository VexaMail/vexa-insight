import { isPublicDnsName } from '../isPublicDnsName'
import { isValidSpfDomain } from './isValidSpfDomain'

/**
 * Whether a name an SPF term built may be sent to the resolver. A macro can put
 * characters in a label that no hostname has (`user+tag`) and the query is
 * still legitimate (RFC 7208 7.3), so the labels below the zone are not judged
 * as hostname labels; the zone itself must be a public one all the same.
 */
export function isPublicSpfQueryName(name: string): boolean {
  if (!isValidSpfDomain(name)) return false
  const labels = name.toLowerCase().replace(/\.$/, '').split('.')
  const hostnameLike = labels.map((label, index) =>
    index >= labels.length - 2 || /^\w(?:[\w-]*\w)?$/.test(label) ? label : 'x',
  )
  return isPublicDnsName(hostnameLike.join('.'))
}
