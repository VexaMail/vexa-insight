/**
 * Fields an admin may change on a user; each is applied only when present.
 */
export type UserUpdateInput = {
  username?: string | undefined
  role?: string | undefined
  /** null lifts the restriction. */
  allowedDomains?: string[] | null | undefined
  password?: string | undefined
}
