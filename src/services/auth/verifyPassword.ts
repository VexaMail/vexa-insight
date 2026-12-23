import crypto from 'node:crypto'
import { hashPassword } from './hashPassword'
import { KEY_LENGTH } from './keyLength'
import { parseStoredHash } from './parseStoredHash'
import { SCRYPT_MAXMEM } from './scryptMaxMem'

/**
 * Checks a password against its stored hash. Without a usable hash it still does
 * the work of one, so the answer takes as long as for a wrong password and does
 * not tell which accounts exist.
 */
export function verifyPassword(password: string, stored: string): boolean {
  const parsed = parseStoredHash(stored)
  if (!parsed) {
    hashPassword(password)
    return false
  }
  const expected = Buffer.from(parsed.hash, 'hex')
  const computed = crypto.scryptSync(password, parsed.salt, KEY_LENGTH, {
    ...parsed.opts,
    maxmem: SCRYPT_MAXMEM,
  })
  if (computed.length !== expected.length) return false
  return crypto.timingSafeEqual(computed, expected)
}
