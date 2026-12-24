/** Whether text holds control characters other than tabs and line breaks. */
export function hasControlCharacter(value: string): boolean {
  return /(?![\t\n\r])\p{Cc}/u.test(value)
}
