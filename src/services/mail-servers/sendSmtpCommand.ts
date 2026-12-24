import type { SmtpReply } from '@/types/mail-servers'
import type { Socket } from 'node:net'
import { readSmtpReply } from './readSmtpReply'

/** Sends one command and waits for its answer. */
export async function sendSmtpCommand(
  socket: Socket,
  command: string,
  signal: AbortSignal,
): Promise<SmtpReply> {
  const reply = readSmtpReply(socket, signal)
  socket.write(`${command}\r\n`)
  return reply
}
