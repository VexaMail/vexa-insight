import type { FcrdnsStatus } from '@/types/ip-rdns'

/**
 * One reverse DNS check of an address: the PTR lookup and, when it found
 * names, their forward confirmation. `fcrdnsStatus` is null when the check
 * failed and therefore established nothing.
 */
export type RdnsCheckOutcome = {
  hostname: string | null
  status: 'success' | 'failed' | 'not_found'
  error: string | null
  fcrdnsStatus: FcrdnsStatus | null
  fcrdnsName: string | null
}
