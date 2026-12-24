import { markDnsLookupFailure } from './markDnsLookupFailure'
import { resolveTxtOrNull } from './resolveTxtOrNull'

export async function resolveTxtSafe(hostname: string): Promise<string[][]> {
  const records = await resolveTxtOrNull(hostname)
  if (records === null) markDnsLookupFailure(hostname)
  return records ?? []
}
