import { parseSpfRecord } from './spfEvaluation/parseSpfRecord'
import { SpfAbort } from './spfEvaluation/SpfAbort'

/** Why a receiver cannot parse an SPF record, or null when its syntax is right. */
export function readSpfSyntaxError(record: string): string | null {
  try {
    parseSpfRecord(record)
    return null
  } catch (error) {
    if (!(error instanceof SpfAbort)) throw error
    return error.message
  }
}
