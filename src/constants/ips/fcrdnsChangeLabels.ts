import type { FcrdnsStatus } from '@/types/ip-rdns'

/** A forward-confirmed reverse DNS outcome as one word or two, for history. */
export const FCRDNS_CHANGE_LABELS: Record<FcrdnsStatus, string> = {
  confirmed: 'confirmed',
  mismatch: 'not confirmed',
  no_ptr: 'no PTR record',
}
