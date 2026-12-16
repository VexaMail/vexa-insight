/** The lower-cased host of a Received field's `by` clause, or null. */
export function readReceivedByHost(received: string): string | null {
  const match = /\bby\s+([^\s;()]+)/i.exec(received)
  return match?.[1]?.toLowerCase() ?? null
}
