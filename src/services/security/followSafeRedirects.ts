import { fetch, type RequestInit as UndiciRequestInit } from 'undici'
import { blockedRedirectResult } from './blockedRedirectResult'
import { checkSafeFetchTarget } from './checkSafeFetchTarget'
import { createPinnedDispatcher } from './createPinnedDispatcher'
import type { FollowSafeRedirectsInput } from './FollowSafeRedirectsInput'
import { MAX_REDIRECT_HOPS } from './maxRedirectHops'
import { redirectRequestInit } from './redirectRequestInit'
import { resolveRedirectTarget } from './resolveRedirectTarget'
import { safeFetchErrorResult } from './safeFetchErrorResult'
import type { SafeFetchResult } from './SafeFetchResult'

/**
 * Dispatch one hop with `redirect: 'manual'` and, when the answer is a
 * redirect, validate the `Location` target with the same SSRF guard as the
 * original URL before dispatching again. Bounded by MAX_REDIRECT_HOPS. Network
 * errors and aborts propagate to safeFetch, which maps them to typed results.
 *
 * Each hop connects through a dispatcher pinned to the addresses its own
 * validation resolved, so the request cannot reach an address the guard never
 * saw. Without that, the guard checks one DNS answer and `fetch` acts on
 * another.
 *
 * `fetch` is undici's own, not the global: the dispatcher comes from the same
 * package, and the undici inside Node 22 and 24 rejects a newer one's.
 */
export async function followSafeRedirects(
  input: FollowSafeRedirectsInput,
): Promise<SafeFetchResult> {
  const { url, addresses, init, signal, keepMethod, followRedirects, hop } =
    input
  const response = (await fetch(url, {
    ...init,
    redirect: 'manual',
    signal,
    dispatcher: createPinnedDispatcher(addresses),
  } as UndiciRequestInit)) as unknown as Response
  const target = followRedirects ? resolveRedirectTarget(response, url) : null
  if (target === null) {
    return {
      ok: true,
      status: response.status,
      dispatched: true,
      response,
      error: null,
    }
  }
  if (hop >= MAX_REDIRECT_HOPS) {
    return safeFetchErrorResult(
      'TOO_MANY_REDIRECTS',
      `Stopped after ${String(MAX_REDIRECT_HOPS)} redirects at ${url}`,
    )
  }
  const nextInit = redirectRequestInit(init, response.status)
  if (keepMethod && nextInit !== init) {
    return safeFetchErrorResult(
      'REDIRECT_DROPS_BODY',
      `HTTP ${String(response.status)} from ${url} to ${target} would drop the request body`,
    )
  }
  const validated = await checkSafeFetchTarget(target)
  if (!validated.ok) return blockedRedirectResult(target, validated.failure)
  await response.body?.cancel()
  return followSafeRedirects({
    url: target,
    addresses: validated.addresses,
    init: nextInit,
    signal,
    keepMethod,
    followRedirects,
    hop: hop + 1,
  })
}
