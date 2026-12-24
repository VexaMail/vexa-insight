import { MAIL_SERVER_TIMEOUT_MS } from '@/constants/mail-servers'
import type { MailServerCheck } from '@/types/mail-servers'
import { openMailServer } from './openMailServer'
import { testMailServerSession } from './testMailServerSession'

/** Connects to one mail server and says how far it got. Never throws. */
export async function checkMailServer(host: string): Promise<MailServerCheck> {
  const signal = AbortSignal.timeout(MAIL_SERVER_TIMEOUT_MS)
  const nothing: MailServerCheck = {
    host,
    status: 'unreachable',
    problem: null,
    address: null,
    banner: null,
    tlsVersion: null,
    certificate: null,
  }
  try {
    const socket = await openMailServer(host, signal)
    try {
      return {
        ...nothing,
        ...(await testMailServerSession(socket, host, signal)),
      }
    } finally {
      socket.destroySoon()
    }
  } catch (err) {
    const problem = signal.aborted
      ? 'No answer in time'
      : err instanceof Error
        ? err.message
        : null
    return { ...nothing, problem }
  }
}
