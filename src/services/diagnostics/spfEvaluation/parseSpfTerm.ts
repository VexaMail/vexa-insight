import type { SpfMechanismTerm, SpfModifierTerm } from '@/types/diagnostics'
import { readSpfTerm } from '@/utils/spf'
import { isSpfMechanismName } from './isSpfMechanismName'
import { SpfAbort } from './SpfAbort'
import { SPF_MECHANISM_PARSERS } from './spfMechanismParsers'

/** One space-separated term of an SPF record; anything unrecognised is a permerror. */
export function parseSpfTerm(raw: string): SpfMechanismTerm | SpfModifierTerm {
  const { qualifier, name, rest } = readSpfTerm(raw)
  if (qualifier === '' && rest.startsWith('=')) {
    return { kind: 'modifier', name, value: rest.slice(1), raw }
  }
  if (!isSpfMechanismName(name) || rest.startsWith('=')) {
    throw new SpfAbort('permerror', `Unknown mechanism: ${raw}`)
  }
  const fields = SPF_MECHANISM_PARSERS[name](name, rest)
  return { kind: 'mechanism', qualifier, raw, ...fields }
}
