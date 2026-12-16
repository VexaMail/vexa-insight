import { confirmForwardNames } from './confirmForwardNames'
import { executeDns } from './executeDns'
import type { RdnsCheckOutcome } from './RdnsCheckOutcome'

/**
 * Looks up the PTR names of an address and confirms them forward. A forward
 * resolver failure fails the whole check, so it is retried rather than stored
 * as a mismatch.
 */
export async function runRdnsCheck(
  ip: string,
  timeoutMs: number,
): Promise<RdnsCheckOutcome> {
  const reverse = await executeDns(ip, timeoutMs)
  if (reverse.status === 'failed') {
    return {
      hostname: null,
      status: 'failed',
      error: reverse.error,
      fcrdnsStatus: null,
      fcrdnsName: null,
    }
  }
  if (reverse.status === 'not_found') {
    return {
      hostname: null,
      status: 'not_found',
      error: reverse.error,
      fcrdnsStatus: 'no_ptr',
      fcrdnsName: null,
    }
  }
  const forward = await confirmForwardNames(ip, reverse.hostnames, timeoutMs)
  if (forward.status === 'failed') {
    return {
      hostname: reverse.hostname,
      status: 'failed',
      error: forward.error,
      fcrdnsStatus: null,
      fcrdnsName: null,
    }
  }
  return {
    hostname: reverse.hostname,
    status: 'success',
    error: null,
    fcrdnsStatus: forward.status,
    fcrdnsName: forward.status === 'confirmed' ? forward.confirmedName : null,
  }
}
