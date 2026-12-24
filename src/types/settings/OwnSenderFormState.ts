/** Fields of the add/edit own server dialog. */
export type OwnSenderFormState = {
  readonly name: string
  /** One IP address or CIDR range per line. */
  readonly addresses: string
}
