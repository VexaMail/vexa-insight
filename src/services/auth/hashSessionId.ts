import crypto from 'node:crypto'

/**
 * The value stored for a session cookie. The cookie carries 128 random bits, so
 * a plain digest is enough to make a copy of the database useless for signing in.
 */
export function hashSessionId(sessionId: string): string {
  return crypto.createHash('sha256').update(sessionId).digest('hex')
}
