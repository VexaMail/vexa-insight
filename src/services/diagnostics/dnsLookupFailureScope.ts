import type { DnsLookupFailureState } from '@/types/diagnostics'
import { AsyncLocalStorage } from 'node:async_hooks'

/** Per-run list the safe resolvers add to when a lookup got no usable answer. */
export const dnsLookupFailureScope =
  new AsyncLocalStorage<DnsLookupFailureState>()
