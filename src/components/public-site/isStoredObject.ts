import type { StoredFields } from '../../types/public-check/StoredFields'

export function isStoredObject(v: unknown): v is StoredFields {
  return typeof v === 'object' && v !== null
}
