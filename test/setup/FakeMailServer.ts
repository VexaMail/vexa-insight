import type { AddressInfo, Server, Socket } from 'node:net'
import { createServer } from 'node:net'
import { createSecureContext, TLSSocket } from 'node:tls'
import type { TestCertificate } from './TestCertificate'

/** A local SMTP server that greets and gives each command a scripted answer. */
export class FakeMailServer {
  readonly commands: string[] = []
  connections = 0
  private readonly server: Server
  private readonly greeting: string
  private readonly answers: Readonly<Record<string, string>>
  private readonly tls: TestCertificate | null

  constructor(
    greeting: string,
    answers: Readonly<Record<string, string>> = {},
    tls: TestCertificate | null = null,
  ) {
    this.greeting = greeting
    this.answers = answers
    this.tls = tls
    this.server = createServer((socket) => {
      this.serve(socket)
    })
  }

  /** Starts on a free port of this machine and returns it. */
  async listen(): Promise<number> {
    await new Promise<void>((resolve) => {
      this.server.listen(0, '127.0.0.1', resolve)
    })
    return (this.server.address() as AddressInfo).port
  }

  close(): void {
    this.server.close()
  }

  private serve(socket: Socket): void {
    this.connections += 1
    socket.on('error', () => undefined)
    socket.write(this.greeting)
    const onData = (data: Buffer) => {
      const command = data.toString().trim()
      this.commands.push(command)
      const answer = this.answers[command]
      if (answer !== undefined) socket.write(answer)
      if (command !== 'STARTTLS' || !this.tls) return
      socket.off('data', onData)
      this.encrypt(socket, this.tls)
    }
    socket.on('data', onData)
  }

  private encrypt(socket: Socket, tls: TestCertificate): void {
    const secure = new TLSSocket(socket, {
      isServer: true,
      secureContext: createSecureContext(tls),
    })
    secure.on('error', () => undefined)
    secure.on('data', (text: Buffer) => {
      this.commands.push(`secure ${text.toString().trim()}`)
    })
  }
}
