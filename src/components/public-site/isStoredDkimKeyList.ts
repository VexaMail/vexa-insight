import { isStoredDkimKey } from './isStoredDkimKey'

/** Reports saved before key details existed have no list. */
export function isStoredDkimKeyList(v: unknown): boolean {
  return v === undefined || (Array.isArray(v) && v.every(isStoredDkimKey))
}
