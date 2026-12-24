import { RECOVERY_CODE_COUNT } from '@/constants/two-factor'
import { base32Encode } from '@/utils/totp'
import { randomBytes } from 'node:crypto'

/** New single-use codes, written as `abcde-fghij`. */
export function createRecoveryCodes(): string[] {
  return Array.from({ length: RECOVERY_CODE_COUNT }, () => {
    const code = base32Encode(randomBytes(7)).toLowerCase()
    return `${code.slice(0, 5)}-${code.slice(5, 10)}`
  })
}
