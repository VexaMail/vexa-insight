import type { SpfMacroContext } from '@/types/diagnostics'
import { SpfAbort } from './SpfAbort'
import { SPF_MACRO_LETTER_VALUES } from './spfMacroLetterValues'
import { transformSpfMacroValue } from './transformSpfMacroValue'

/** One `%{...}` expression; an upper-case letter URL-encodes its value. */
export function expandSpfMacroExpression(
  expression: string,
  context: SpfMacroContext,
): string {
  const match = /^\{([a-z])(\d*)(r?)([.\-+,/_=]*)\}$/i.exec(expression)
  const letter = match?.[1] ?? ''
  const value = SPF_MACRO_LETTER_VALUES[letter.toLowerCase()]
  if (!match || !value) {
    throw new SpfAbort('permerror', `Invalid macro: %${expression}`)
  }
  const transformed = transformSpfMacroValue(
    value(context),
    match[2] ?? '',
    (match[3] ?? '') !== '',
    match[4] ?? '',
  )
  return letter === letter.toUpperCase()
    ? encodeURIComponent(transformed)
    : transformed
}
