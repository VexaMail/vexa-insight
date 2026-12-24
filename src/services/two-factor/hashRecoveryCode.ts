import { normalizeRecoveryCode } from '@/utils/totp'
import { createHash } from 'node:crypto'

/** A code carries 50 random bits, so a plain digest cannot be guessed back. */
export function hashRecoveryCode(code: string): string {
  return createHash('sha256').update(normalizeRecoveryCode(code)).digest('hex')
}
