import type { DnsTimeoutState } from '@/types/diagnostics'
import { AsyncLocalStorage } from 'node:async_hooks'

/** Per-run flag the safe resolvers raise when a lookup timed out. */
export const dnsTimeoutScope = new AsyncLocalStorage<DnsTimeoutState>()
