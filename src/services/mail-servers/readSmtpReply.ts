import { SMTP_REPLY_MAX_LENGTH } from '@/constants/mail-servers'
import type { SmtpReply } from '@/types/mail-servers'
import { on } from 'node:events'
import type { Socket } from 'node:net'

/**
 * Waits for the next complete answer of an SMTP server, which may take several
 * lines (RFC 5321 section 4.2). Throws when the connection ends first, when the
 * answer is not SMTP or when `signal` aborts.
 */
export async function readSmtpReply(
  socket: Socket,
  signal: AbortSignal,
): Promise<SmtpReply> {
  let text = ''
  const chunks = on(socket, 'data', { signal, close: ['end', 'close'] })
  for await (const [chunk] of chunks as AsyncIterable<[Buffer]>) {
    text += chunk.toString('latin1')
    if (text.length > SMTP_REPLY_MAX_LENGTH) break
    if (!/(?:^|\n)\d{3}(?: [^\n]*)?\r?\n$/.test(text)) continue
    const lines = text.trimEnd().split(/\r?\n/)
    return {
      code: Number(lines.at(-1)?.slice(0, 3)),
      lines: lines.map((line) => line.slice(4)),
    }
  }
  throw new Error(
    text === ''
      ? 'The server closed the connection'
      : 'The server did not answer in SMTP',
  )
}
