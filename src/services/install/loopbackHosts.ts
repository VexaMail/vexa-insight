/**
 * Bind addresses the install gate accepts without VEXA_ALLOW_REMOTE_INSTALL=1.
 *
 * `0.0.0.0` is the bind address of the container image, so there the gate
 * always passes: inside a container the peer of a local `docker run` user is the
 * bridge, not the loopback, and refusing it would lock that user out. The
 * one-time install token is what guards the installer.
 */
export const LOOPBACK_HOSTS: ReadonlySet<string> = new Set([
  'localhost',
  '127.0.0.1',
  '::1',
  '0.0.0.0',
])
