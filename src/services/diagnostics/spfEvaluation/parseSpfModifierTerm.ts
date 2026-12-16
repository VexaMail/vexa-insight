import type { SpfModifierTerm } from '@/types/diagnostics'

/** A `name=value` modifier, or null when the term is a mechanism. */
export function parseSpfModifierTerm(raw: string): SpfModifierTerm | null {
  const match = /^([a-z][\w.-]*)=(.*)$/i.exec(raw)
  if (!match) return null
  const [, name = '', value = ''] = match
  return { kind: 'modifier', name: name.toLowerCase(), value, raw }
}
