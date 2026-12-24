import type { MailServerCheck } from '@/types/mail-servers'
import type { Socket } from 'node:net'
import { readSmtpReply } from './readSmtpReply'
import { sendSmtpCommand } from './sendSmtpCommand'
import { startMailServerTls } from './startMailServerTls'

/**
 * Greets the server, asks what it offers and starts TLS. It names no sender or
 * recipient, so no mail can be sent or relayed.
 */
export async function testMailServerSession(
  socket: Socket,
  host: string,
  signal: AbortSignal,
): Promise<Partial<MailServerCheck>> {
  const greeting = await readSmtpReply(socket, signal)
  const banner = (greeting.lines[0] ?? '')
    .replace(/[^\x20-\x7e]/g, '')
    .slice(0, 200)
  const seen = { address: socket.remoteAddress ?? null, banner }
  if (greeting.code !== 220) return { ...seen, status: 'rejected' }

  const hello = await sendSmtpCommand(socket, 'EHLO localhost', signal)
  if (hello.code !== 250) {
    return { ...seen, status: 'rejected', problem: hello.lines.join(' ') }
  }
  if (!hello.lines.some((line) => line.trim().toUpperCase() === 'STARTTLS')) {
    socket.end('QUIT\r\n')
    return { ...seen, status: 'no_tls' }
  }
  try {
    return { ...seen, ...(await startMailServerTls(socket, host, signal)) }
  } catch (err) {
    return {
      ...seen,
      status: 'tls_failed',
      problem: err instanceof Error ? err.message : null,
    }
  }
}
