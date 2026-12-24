import type { DiagnosticsCacheHolder } from '@/types/diagnostics'
import { trackDnsLookupFailures } from './trackDnsLookupFailures'

export async function withDiagnosticsCache<T>(
  key: string,
  ttlMs: number,
  loader: () => Promise<T>,
  shouldCache: (value: T, failedHosts: readonly string[]) => boolean = (
    _value,
    failedHosts,
  ) => failedHosts.length === 0,
): Promise<T> {
  const holder = globalThis as DiagnosticsCacheHolder<T>
  const cache = (holder.__vexaDiagnosticsCache ??= new Map())

  const cached = cache.get(key)
  const now = Date.now()

  if (cached && cached.expiresAt > now) {
    return cached.value
  }

  const { value, failedHosts } = await trackDnsLookupFailures(loader)
  // By default a failed lookup is not remembered, so the next run asks again.
  if (shouldCache(value, failedHosts)) {
    cache.set(key, { expiresAt: now + ttlMs, value })
  }

  return value
}
