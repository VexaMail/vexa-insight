import type { IpLookUpErrorProps } from '@/types/ips'

/** Why the last live lookup failed; the facts shown are from before it. */
export function IpLookUpError({ error }: Readonly<IpLookUpErrorProps>) {
  return error ? (
    <p role="alert" className="text-danger mt-3 text-xs">
      {error}
    </p>
  ) : null
}
