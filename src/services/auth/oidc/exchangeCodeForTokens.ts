import { env } from '@/lib/env'
import type { ExchangeCodeInput, OidcTokenResponse } from '@/types/auth'
import { OIDC_TIMEOUT_MS } from './oidcTimeoutMs'
import { readOidcJson } from './readOidcJson'

/**
 * Exchanges an authorization code (plus the PKCE verifier) for tokens at
 * the IdP's token endpoint. Uses client_secret_basic for client auth, with each
 * part form-encoded before joining as RFC 6749 section 2.3.1 requires;
 * adjust if your IdP requires client_secret_post.
 */
export async function exchangeCodeForTokens(
  input: ExchangeCodeInput,
): Promise<OidcTokenResponse> {
  const clientId = env.OIDC_CLIENT_ID ?? ''
  const clientSecret = env.OIDC_CLIENT_SECRET ?? ''
  const body = new URLSearchParams({
    grant_type: 'authorization_code',
    code: input.code,
    redirect_uri: env.OIDC_REDIRECT_URI ?? '',
    code_verifier: input.codeVerifier,
    client_id: clientId,
  })
  const res = await fetch(input.discovery.token_endpoint, {
    method: 'POST',
    headers: {
      accept: 'application/json',
      'content-type': 'application/x-www-form-urlencoded',
      authorization:
        'Basic ' +
        Buffer.from(
          `${encodeURIComponent(clientId)}:${encodeURIComponent(clientSecret)}`,
        ).toString('base64'),
    },
    body,
    signal: AbortSignal.timeout(OIDC_TIMEOUT_MS),
  })
  if (!res.ok) {
    throw new Error(
      `token exchange failed: ${String(res.status)} ${res.statusText}`,
    )
  }
  return (await readOidcJson(res)) as OidcTokenResponse
}
