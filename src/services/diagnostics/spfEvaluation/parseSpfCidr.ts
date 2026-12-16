import { SpfAbort } from './SpfAbort'

/** A CIDR length from a term, or `fallback` when absent; out of range is a permerror. */
export function parseSpfCidr(
  digits: string | undefined,
  max: number,
  fallback: number,
): number {
  if (digits === undefined) return fallback
  const prefix = Number(digits)
  if (!/^(?:0|[1-9]\d*)$/.test(digits) || prefix > max) {
    throw new SpfAbort('permerror', `Invalid CIDR length /${digits}`)
  }
  return prefix
}
