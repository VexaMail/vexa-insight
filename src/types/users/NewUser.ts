export type NewUser = {
  username: string
  password?: string | undefined
  role?: string | undefined
  allowedDomains?: string[] | null | undefined
}
