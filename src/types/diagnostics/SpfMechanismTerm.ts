import type { SpfMechanismFields } from './SpfMechanismFields'
import type { SpfQualifier } from './SpfQualifier'

export type SpfMechanismTerm = SpfMechanismFields & {
  readonly kind: 'mechanism'
  readonly qualifier: SpfQualifier
  readonly raw: string
}
