import { BASE32_ALPHABET } from '@/constants/two-factor'

/** RFC 4648 base32 without padding, the form authenticator apps read. */
export function base32Encode(bytes: Uint8Array): string {
  const bits = Array.from(bytes, (byte) =>
    byte.toString(2).padStart(8, '0'),
  ).join('')
  return (bits.match(/.{1,5}/g) ?? [])
    .map((group) => BASE32_ALPHABET.charAt(parseInt(group.padEnd(5, '0'), 2)))
    .join('')
}
