/**
 * What the audit log keeps of a username that matches no account. People type
 * their password into the wrong field, so only a value shaped like an email
 * address is kept; the rest is reduced to its first two characters.
 */
export function maskUnknownUsername(username: string): string {
  const isEmailShaped =
    username.length <= 254 && /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(username)
  return isEmailShaped ? username : `${username.slice(0, 2)}***`
}
