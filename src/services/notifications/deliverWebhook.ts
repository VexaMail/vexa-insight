import { safeFetch } from '@/services/security'
import type { WebhookDeliveryResult } from '@/types/notifications'
import { log } from '@/utils/log'
import {
  isRetryableFetchError,
  isRetryableWebhookStatus,
} from '@/utils/notifications'
import { DISPATCH_TIMEOUT_MS } from './dispatchTimeoutMs'

export async function deliverWebhook(
  url: string,
  body: string,
  signature: string | null,
): Promise<WebhookDeliveryResult> {
  const headers: Record<string, string> = {
    'content-type': 'application/json',
    'user-agent': 'vexa-insight-webhook/1',
  }
  if (signature) headers['x-vexa-signature'] = signature
  const res = await safeFetch(url, {
    method: 'POST',
    headers,
    body,
    timeoutMs: DISPATCH_TIMEOUT_MS,
    // Followed as a GET, a redirect would lose the event and still answer 200.
    keepMethod: true,
  })
  if (!res.ok) {
    // The message can name the private address a host resolved to; the stored
    // error is returned by the API, so only the code goes there.
    log.warn('webhook.delivery_failed', {
      code: res.error.code,
      message: res.error.message,
    })
    return {
      status: null,
      error: res.error.code,
      retryable: isRetryableFetchError(res.error.code),
    }
  }
  const ok = res.status !== null && res.status >= 200 && res.status < 300
  return {
    status: res.status,
    error: ok ? null : `HTTP ${String(res.status)}`,
    retryable:
      !ok && res.status !== null && isRetryableWebhookStatus(res.status),
  }
}
