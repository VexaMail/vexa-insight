import { TOTP_DIGITS } from '@/constants/two-factor'
import { createHmac } from 'node:crypto'
import { base32Decode } from './base32Decode'

/** The code of one time step (RFC 6238 over RFC 4226, HMAC-SHA-1). */
export function totpCode(secret: string, step: number): string {
  const counter = Buffer.alloc(8)
  counter.writeBigUInt64BE(BigInt(step))
  const digest = createHmac('sha1', base32Decode(secret))
    .update(counter)
    .digest()
  const offset = digest.readUInt8(digest.length - 1) & 0x0f
  const value = digest.readUInt32BE(offset) & 0x7fffffff
  return String(value % 10 ** TOTP_DIGITS).padStart(TOTP_DIGITS, '0')
}
