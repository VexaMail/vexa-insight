import type { ApiData, ApiFailureBody } from '@/types/http'
import type {
  InstallRequestBody,
  InstallSubmitResult,
  RedirectTarget,
} from '@/types/install'

/** Posts the install and reports where to go next, or why it failed. */
export async function postInstall(
  body: InstallRequestBody,
): Promise<InstallSubmitResult> {
  const res = await fetch('/api/install', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

  const json = (await res.json()) as
    Partial<ApiData<Partial<RedirectTarget>>> | ApiFailureBody

  if (!res.ok) {
    const err = json as ApiFailureBody
    return {
      ok: false,
      message: err.error?.message ?? `Error ${String(res.status)}`,
    }
  }

  const data = (json as ApiData<RedirectTarget>).data
  return { ok: true, redirect: data.redirect || '/settings' }
}
