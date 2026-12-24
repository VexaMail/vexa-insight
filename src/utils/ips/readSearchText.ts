/** The text of a search parameter: its first value, trimmed. */
export function readSearchText(raw: string | string[] | undefined): string {
  return ((Array.isArray(raw) ? raw[0] : raw) ?? '').trim()
}
