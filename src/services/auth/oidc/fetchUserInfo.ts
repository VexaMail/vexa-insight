import type { OidcDiscovery, OidcUserInfo } from '@/types/auth'
import { OIDC_TIMEOUT_MS } from './oidcTimeoutMs'
import { readOidcJson } from './readOidcJson'

/**
 * Fetches the userinfo claims from the IdP. Throws if the endpoint is
 * not advertised by discovery or the request fails — callers should
 * surface this as an auth failure to the user.
 */
export async function fetchUserInfo(
  discovery: OidcDiscovery,
  accessToken: string,
): Promise<OidcUserInfo> {
  if (!discovery.userinfo_endpoint) {
    throw new Error('IdP does not advertise a userinfo_endpoint')
  }
  const res = await fetch(discovery.userinfo_endpoint, {
    headers: {
      accept: 'application/json',
      authorization: `Bearer ${accessToken}`,
    },
    signal: AbortSignal.timeout(OIDC_TIMEOUT_MS),
  })
  if (!res.ok) {
    throw new Error(`userinfo failed: ${String(res.status)} ${res.statusText}`)
  }
  return (await readOidcJson(res)) as OidcUserInfo
}
