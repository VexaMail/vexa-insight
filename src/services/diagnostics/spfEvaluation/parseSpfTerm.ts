import type {
  SpfMechanismTerm,
  SpfModifierTerm,
  SpfQualifier,
} from '@/types/diagnostics'
import { isSpfMechanismName } from './isSpfMechanismName'
import { parseSpfModifierTerm } from './parseSpfModifierTerm'
import { SpfAbort } from './SpfAbort'
import { SPF_MECHANISM_PARSERS } from './spfMechanismParsers'

/** One space-separated term of an SPF record; anything unrecognised is a permerror. */
export function parseSpfTerm(raw: string): SpfMechanismTerm | SpfModifierTerm {
  const modifier = parseSpfModifierTerm(raw)
  if (modifier) return modifier
  const mechanism = /^([+\-~?]?)([a-z][a-z0-9]*)([:/].*)?$/i.exec(raw)
  const name = mechanism?.[2]?.toLowerCase() ?? ''
  if (!mechanism || !isSpfMechanismName(name)) {
    throw new SpfAbort('permerror', `Unknown mechanism: ${raw}`)
  }
  const qualifier = (mechanism[1] ?? '') as SpfQualifier
  const fields = SPF_MECHANISM_PARSERS[name](name, mechanism[3] ?? '')
  return { kind: 'mechanism', qualifier, raw, ...fields }
}
