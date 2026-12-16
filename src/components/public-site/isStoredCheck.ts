import { isStoredObject } from './isStoredObject'

export function isStoredCheck(v: unknown): boolean {
  return (
    isStoredObject(v) &&
    typeof v.name === 'string' &&
    typeof v.status === 'string' &&
    ['pass', 'attention', 'unknown', 'info'].includes(v.status) &&
    typeof v.summary === 'string' &&
    typeof v.recommendation === 'string' &&
    Array.isArray(v.records) &&
    v.records.every((r) => typeof r === 'string')
  )
}
