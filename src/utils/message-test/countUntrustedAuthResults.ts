import type { HeaderField } from '@/types/message-test'
import { readAuthservId } from './readAuthservId'

/**
 * How many Authentication-Results fields are not the trusted receiver's own:
 * another authserv-id, or written below its Received field.
 */
export function countUntrustedAuthResults(
  fields: HeaderField[],
  trustedFields: HeaderField[],
  trustedReceiver: string,
): number {
  const isAuthResults = (field: HeaderField): boolean =>
    field.name === 'authentication-results'
  const trusted = trustedFields.filter(
    (field) =>
      isAuthResults(field) && readAuthservId(field.value) === trustedReceiver,
  ).length
  return fields.filter(isAuthResults).length - trusted
}
