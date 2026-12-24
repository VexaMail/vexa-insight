/** One of the operator's own mail servers, or a group of them. */
export type OwnSender = {
  readonly id: number
  readonly name: string
  /** IP addresses and CIDR ranges, IPv4 or IPv6. */
  readonly addresses: readonly string[]
}
