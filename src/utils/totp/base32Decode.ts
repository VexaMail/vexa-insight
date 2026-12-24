import { BASE32_ALPHABET } from '@/constants/two-factor'

/** The bytes of an unpadded base32 text written by `base32Encode`. */
export function base32Decode(text: string): Buffer {
  const bits = Array.from(text, (char) =>
    BASE32_ALPHABET.indexOf(char).toString(2).padStart(5, '0'),
  ).join('')
  return Buffer.from(
    (bits.match(/.{8}/g) ?? []).map((byte) => parseInt(byte, 2)),
  )
}
