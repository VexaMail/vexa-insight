import { isStoredDkimKeyList } from './isStoredDkimKeyList'
import { isStoredObject } from './isStoredObject'
import { isStoredTextList } from './isStoredTextList'

export function isStoredCheck(v: unknown): boolean {
  return (
    isStoredObject(v) &&
    typeof v.name === 'string' &&
    typeof v.status === 'string' &&
    ['pass', 'attention', 'unknown', 'info'].includes(v.status) &&
    typeof v.summary === 'string' &&
    typeof v.recommendation === 'string' &&
    isStoredTextList(v.records) &&
    isStoredDkimKeyList(v.dkimKeys)
  )
}
