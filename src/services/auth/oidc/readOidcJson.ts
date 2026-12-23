import { readCappedText } from '@/services/security'
import { MAX_OIDC_RESPONSE_BYTES } from './maxOidcResponseBytes'
import { OIDC_TIMEOUT_MS } from './oidcTimeoutMs'

/** Parses a JSON answer from the IdP, bounded in size and time. */
export async function readOidcJson(res: Response): Promise<unknown> {
  const text = await readCappedText(
    res,
    MAX_OIDC_RESPONSE_BYTES,
    OIDC_TIMEOUT_MS,
  )
  return JSON.parse(text) as unknown
}
