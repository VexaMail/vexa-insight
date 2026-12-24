import { isIP } from 'node:net'

/**
 * The address of a forwarded entry. Some proxies write the port of the
 * connection after it, which would make one client look like many.
 */
export function withoutPort(entry: string): string {
  const address = entry.startsWith('[')
    ? entry.slice(1).replace(/\].*$/, '')
    : entry.replace(/:\d+$/, '')
  return isIP(entry) === 0 && isIP(address) !== 0 ? address : entry
}
