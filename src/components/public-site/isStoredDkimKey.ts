import { isStoredObject } from './isStoredObject'
import { publicDkimVerdictLabels } from './publicDkimVerdictLabels'

export function isStoredDkimKey(v: unknown): boolean {
  return (
    isStoredObject(v) &&
    typeof v.selector === 'string' &&
    typeof v.verdict === 'string' &&
    Object.hasOwn(publicDkimVerdictLabels, v.verdict) &&
    typeof v.detail === 'string'
  )
}
