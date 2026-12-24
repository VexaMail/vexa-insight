import type { ImapFlow } from 'imapflow'
import { isNoConnectionError } from './isNoConnectionError'
import { isRefusedByServer } from './isRefusedByServer'

/**
 * Whether a failed command means that the connection is lost, so further
 * commands would fail as well, rather than that the server said no to this one.
 */
export function isConnectionGone(client: ImapFlow, err: unknown): boolean {
  if (isRefusedByServer(err)) return false
  return isNoConnectionError(err) || !client.usable
}
