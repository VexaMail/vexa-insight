import { SMTP_PORT } from '@/constants/mail-servers'
import {
  pinnedAddressLookup,
  resolvePublicAddresses,
} from '@/services/security'
import type { Socket } from 'node:net'
import { connect } from 'node:net'
import { untilAborted } from './untilAborted'

/**
 * Opens a connection to a mail server found in DNS. The addresses are checked
 * first and the connection goes to those and no others, so a name cannot lead
 * to this machine or its network. Aborting `signal` closes the connection.
 */
export async function openMailServer(
  host: string,
  signal: AbortSignal,
): Promise<Socket> {
  const resolved = await untilAborted(resolvePublicAddresses(host), signal)
  if (!resolved.ok) throw new Error(resolved.failure.error?.message)
  const socket = connect({
    host,
    port: SMTP_PORT,
    lookup: pinnedAddressLookup(resolved.addresses),
    autoSelectFamily: true,
    autoSelectFamilyAttemptTimeout: 3000,
    signal,
  })
  // Every step waits for its own answer; this keeps a late error from being
  // thrown where nobody can catch it.
  socket.on('error', () => undefined)
  return socket
}
