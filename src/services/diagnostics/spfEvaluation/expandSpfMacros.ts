import type { SpfMacroContext } from '@/types/diagnostics'
import { expandSpfMacroExpression } from './expandSpfMacroExpression'
import { SpfAbort } from './SpfAbort'
import { SPF_MACRO_LITERAL_ESCAPES } from './spfMacroLiteralEscapes'

/** Expands the macros of a domain-spec; a stray `%` is a permerror. */
export function expandSpfMacros(
  spec: string,
  context: SpfMacroContext,
): string {
  return spec.replace(/%(\{[^}]*\}?|[\s\S]?)/g, (_match, body: string) => {
    if (body.startsWith('{')) return expandSpfMacroExpression(body, context)
    const literal = SPF_MACRO_LITERAL_ESCAPES[body]
    if (literal === undefined) {
      throw new SpfAbort('permerror', `Invalid macro: %${body}`)
    }
    return literal
  })
}
