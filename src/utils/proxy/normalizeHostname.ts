/** Lower-cases a `Host` value and drops its port and the root dot. */
export function normalizeHostname(host: string): string {
  return host.trim().toLowerCase().replace(/:\d*$/, '').replace(/\.$/, '')
}
