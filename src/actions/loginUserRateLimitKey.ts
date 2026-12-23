/** Rate-limit key for a typed username, bounded because the caller chooses it. */
export function loginUserRateLimitKey(username: string): string {
  return `login-user:${username.trim().toLowerCase().slice(0, 254)}`
}
