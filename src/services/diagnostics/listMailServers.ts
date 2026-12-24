import { resolveMxSafe } from './resolveMxSafe'
import { sortMxRecords } from './sortMxRecords'
import { trackDnsLookupFailures } from './trackDnsLookupFailures'

/**
 * The names of a domain's mail servers, preferred first; empty when it has
 * none or says it takes no mail (RFC 7505), null when DNS did not answer.
 */
export async function listMailServers(
  domainName: string,
): Promise<string[] | null> {
  const { value, failedHosts } = await trackDnsLookupFailures(async () =>
    resolveMxSafe(domainName),
  )
  if (failedHosts.length > 0) return null
  const hosts = sortMxRecords(value).map(({ exchange }) =>
    exchange.replace(/\.$/, '').toLowerCase(),
  )
  return [...new Set(hosts)].filter((host) => host !== '')
}
