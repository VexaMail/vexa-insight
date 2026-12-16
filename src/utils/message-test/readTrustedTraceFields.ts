import type { HeaderField } from '@/types/message-test'
import { readReceivedByHost } from './readReceivedByHost'

/**
 * The fields the trusted receiver prepended: everything from the top down to
 * and including the first Received field it added. Fields below that line
 * arrived with the message and may be forged; empty when the receiver added
 * no Received field, because then nothing can be attributed to it.
 */
export function readTrustedTraceFields(
  fields: HeaderField[],
  trustedReceiver: string,
): HeaderField[] {
  const index = fields.findIndex(
    (field) =>
      field.name === 'received' &&
      readReceivedByHost(field.value) === trustedReceiver,
  )
  return index === -1 ? [] : fields.slice(0, index + 1)
}
