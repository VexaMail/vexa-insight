export type LoginCredentials = {
  username: string
  password: string
  /** The second factor; empty until the form asks for it. */
  code: string
}
