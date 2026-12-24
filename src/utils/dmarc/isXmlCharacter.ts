/** Whether an XML 1.0 text may hold the character with this code point. */
export function isXmlCharacter(code: number): boolean {
  if (code < 0x20) return [0x9, 0xa, 0xd].includes(code)
  const isSurrogate = code >= 0xd8_00 && code <= 0xdf_ff
  const isNoncharacter = code === 0xff_fe || code === 0xff_ff
  return !isSurrogate && !isNoncharacter && code <= 0x10_ff_ff
}
