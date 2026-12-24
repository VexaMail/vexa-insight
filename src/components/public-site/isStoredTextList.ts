export function isStoredTextList(v: unknown): boolean {
  return Array.isArray(v) && v.every((item) => typeof item === 'string')
}
