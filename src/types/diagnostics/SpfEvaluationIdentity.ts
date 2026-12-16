/** The connection an SPF check evaluates: who sent, from where. */
export type SpfEvaluationIdentity = {
  /** The connecting client's address. */
  readonly ip: string
  /** The MAIL FROM address, `local@domain`; its domain is the one checked. */
  readonly sender: string
  /** The HELO/EHLO name, which the `%{h}` macro expands to. */
  readonly helo: string
}
