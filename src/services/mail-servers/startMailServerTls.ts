import type { MailServerCheck } from '@/types/mail-servers'
import { once } from 'node:events'
import type { Socket } from 'node:net'
import { connect } from 'node:tls'
import { certificateProblem } from './certificateProblem'
import { describeCertificate } from './describeCertificate'
import { sendSmtpCommand } from './sendSmtpCommand'

/**
 * Encrypts an open SMTP session and says what the server showed. An invalid
 * certificate does not end the session: nothing private is sent, and it is what
 * the test is there to find.
 */
export async function startMailServerTls(
  socket: Socket,
  host: string,
  signal: AbortSignal,
): Promise<Partial<MailServerCheck>> {
  const reply = await sendSmtpCommand(socket, 'STARTTLS', signal)
  if (reply.code !== 220) throw new Error(reply.lines.join(' '))
  const secure = connect({
    socket,
    servername: host,
    rejectUnauthorized: false,
  })
  secure.on('error', () => undefined)
  await once(secure, 'secureConnect', { signal })
  const problem = certificateProblem(secure)
  const found = {
    status: problem === null ? 'ok' : 'bad_certificate',
    problem,
    tlsVersion: secure.getProtocol(),
    certificate: describeCertificate(secure),
  } as const
  // The caller closes the connection, so the goodbye has to be out by then.
  await new Promise<void>((resolve) => {
    secure.end('QUIT\r\n', () => {
      resolve()
    })
  })
  return found
}
