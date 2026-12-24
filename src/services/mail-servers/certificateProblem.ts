import { CERTIFICATE_PROBLEMS } from '@/constants/mail-servers'
import type { TLSSocket } from 'node:tls'

/** Why the server's certificate is not valid for its name; null when it is. */
export function certificateProblem(socket: TLSSocket): string | null {
  if (socket.authorized) return null
  // Node types it as an error, but sets the code of the error when it has one.
  const reason = String(socket.authorizationError)
  return CERTIFICATE_PROBLEMS[reason] ?? reason
}
