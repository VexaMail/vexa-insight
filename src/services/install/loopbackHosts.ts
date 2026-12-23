/**
 * Hostnames considered loopback for the install gate. Requests resolving to
 * any other host are rejected unless VEXA_ALLOW_REMOTE_INSTALL=1.
 *
 * `0.0.0.0` is the bind host of the container image, so there this check always
 * passes: the one-time install token is what actually guards the installer.
 */
export const LOOPBACK_HOSTS: ReadonlySet<string> = new Set([
  'localhost',
  '127.0.0.1',
  '::1',
  '0.0.0.0',
])
