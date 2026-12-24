/** The parts of a session the second factor needs. */
export type SignedInAccount = {
  readonly user: {
    readonly id: string
    readonly username: string
    readonly passwordHash: string
  }
  readonly session: { readonly id: string }
}
