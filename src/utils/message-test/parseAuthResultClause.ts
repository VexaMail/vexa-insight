import type { AuthResultClause } from '@/types/message-test'

/**
 * One `method=result ptype.property=value ...` clause; null for the `none`
 * placeholder or anything without a method result.
 */
export function parseAuthResultClause(clause: string): AuthResultClause | null {
  const [head, ...rest] = clause.trim().split(/\s+/)
  const eq = head?.indexOf('=') ?? -1
  if (head === undefined || eq <= 0) return null
  const result = head.slice(eq + 1).toLowerCase()
  if (result === '') return null
  const properties: Record<string, string> = {}
  for (const token of rest) {
    const at = token.indexOf('=')
    const name = token.slice(0, at).toLowerCase()
    if (at <= 0 || !name.includes('.')) continue
    properties[name] = token.slice(at + 1).replace(/^"|"$/g, '')
  }
  return {
    method: head
      .slice(0, eq)
      .replace(/\/\d+$/, '')
      .toLowerCase(),
    result,
    properties,
  }
}
