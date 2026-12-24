import { isPrivateIp } from '@/services/security'
import { isIP } from 'node:net'

/** The address in lower case, or null when it is not a public IP address. */
export function normalizePublicAddress(value: string): string | null {
  const address = value.trim().toLowerCase()
  // A zone, as in fe80::1%eth0, only means something on one machine.
  if (isIP(address) === 0 || address.includes('%')) return null
  return isPrivateIp(address) ? null : address
}
