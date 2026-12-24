import type { AdminApiResult, OwnSenderFormState } from '@/types/settings'

/** The own server request body; the API checks the addresses themselves. */
export function toOwnSenderPayload(
  form: OwnSenderFormState,
): AdminApiResult<unknown> {
  const name = form.name.trim()
  const addresses = [
    ...new Set(form.addresses.split(/[\s,]+/).filter((entry) => entry !== '')),
  ]
  if (name === '') return { ok: false, message: 'Name is required.' }
  if (addresses.length === 0) {
    return { ok: false, message: 'Add at least one address.' }
  }
  return { ok: true, data: { name, addresses } }
}
