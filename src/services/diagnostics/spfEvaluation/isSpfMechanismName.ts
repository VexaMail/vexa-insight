import type { SpfMechanismName } from '@/types/diagnostics'
import { SPF_MECHANISM_PARSERS } from './spfMechanismParsers'

export function isSpfMechanismName(name: string): name is SpfMechanismName {
  return Object.hasOwn(SPF_MECHANISM_PARSERS, name)
}
