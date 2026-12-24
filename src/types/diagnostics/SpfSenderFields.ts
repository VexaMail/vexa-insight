/** The sender check form as typed; empty optional fields are left out. */
export type SpfSenderFields = {
  readonly ip: string
  readonly sender: string
  readonly helo: string
}
