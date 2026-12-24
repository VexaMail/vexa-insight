import type { SpfTermParts } from '@/types/diagnostics'
import { readSpfTerm } from './readSpfTerm'

/** Every term of an SPF record after its version, in the order written. */
export function readSpfTerms(record: string): SpfTermParts[] {
  return record.trim().split(/\s+/).slice(1).map(readSpfTerm)
}
