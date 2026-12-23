import type { OidcDiscovery } from '@/types/auth'
import { oidcDiscoveryCache } from './oidcDiscoveryCache'
import { OIDC_DISCOVERY_TTL_MS } from './oidcDiscoveryTtlMs'
import { OIDC_TIMEOUT_MS } from './oidcTimeoutMs'
import { readOidcJson } from './readOidcJson'

/**
 * Fetches and caches the `.well-known/openid-configuration` document for
 * an issuer. Cached for `OIDC_DISCOVERY_TTL_MS`; a cold callback flow
 * does not justify a refetch on every hit.
 */
export async function discoverIssuer(issuer: string): Promise<OidcDiscovery> {
  const normalized = issuer.endsWith('/') ? issuer.slice(0, -1) : issuer
  const cached = oidcDiscoveryCache.get(normalized)
  if (cached && Date.now() - cached.fetchedAt < OIDC_DISCOVERY_TTL_MS) {
    return cached.doc
  }
  const url = `${normalized}/.well-known/openid-configuration`
  const res = await fetch(url, {
    headers: { accept: 'application/json' },
    signal: AbortSignal.timeout(OIDC_TIMEOUT_MS),
  })
  if (!res.ok) {
    throw new Error(
      `OIDC discovery failed: ${String(res.status)} ${res.statusText}`,
    )
  }
  const doc = (await readOidcJson(res)) as OidcDiscovery
  oidcDiscoveryCache.set(normalized, { fetchedAt: Date.now(), doc })
  return doc
}
