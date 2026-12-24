import type { PublicReverseDnsReport } from '@/types/public-check'
import { buildPublicReverseDnsCheck } from './buildPublicReverseDnsCheck'
import { createPublicResolver } from './createPublicResolver'

/** Looks one address up, in twelve seconds at most. */
export async function runPublicReverseDnsCheck(
  address: string,
): Promise<PublicReverseDnsReport> {
  const resolver = createPublicResolver()
  const deadline = setTimeout(() => {
    resolver.cancel()
  }, 12_000)
  try {
    const check = await buildPublicReverseDnsCheck(resolver, address)
    return { address, checkedAt: new Date().toISOString(), check }
  } finally {
    clearTimeout(deadline)
    resolver.cancel()
  }
}
