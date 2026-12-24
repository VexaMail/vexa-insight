import { performDnsLookup } from './performDnsLookup'
import type { ReverseDnsResult } from './ReverseDnsResult'

/**
 * Executes reverse DNS and normalizes failures to hostname lookup states.
 */
export async function executeDns(
  ip: string,
  timeoutMs: number,
): Promise<ReverseDnsResult> {
  try {
    // Sorted, because resolvers rotate the answer and a new first name would
    // read as a changed PTR.
    const names = await performDnsLookup(ip, timeoutMs)
    const hostnames = names.toSorted()
    if (hostnames.length > 0) {
      return {
        hostname: hostnames[0] ?? null,
        hostnames,
        status: 'success',
        error: null,
      }
    }
    return {
      hostname: null,
      hostnames: [],
      status: 'not_found',
      error: 'No PTR record',
    }
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : String(error)
    const errorCode = (error as NodeJS.ErrnoException).code

    if (errorCode === 'ENOTFOUND' || errorCode === 'ENODATA') {
      return {
        hostname: null,
        hostnames: [],
        status: 'not_found',
        error: errorCode,
      }
    }
    if (errorMessage === 'TIMEOUT') {
      return {
        hostname: null,
        hostnames: [],
        status: 'failed',
        error: 'Timeout resolving DNS',
      }
    }
    return {
      hostname: null,
      hostnames: [],
      status: 'failed',
      error: errorMessage || 'Unknown DNS Error',
    }
  }
}
