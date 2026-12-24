import type { HeaderField, ReceivedHop } from '@/types/message-test'
import { cleanHeaderValue } from '@/utils/mail-headers'
import { readReceivedByHost } from './readReceivedByHost'
import { readReceivedFromIp } from './readReceivedFromIp'

/** The servers a message passed through, last one first. */
export function listReceivedHops(
  fields: readonly HeaderField[],
): ReceivedHop[] {
  const hops = fields
    .filter((field) => field.name === 'received')
    .map(({ value }) => {
      const clean = cleanHeaderValue(value, (text) => text)
      const at = Date.parse(clean.slice(clean.lastIndexOf(';') + 1))
      return {
        from: /^\s*from\s+([^\s;]+)/i.exec(clean)?.[1] ?? null,
        ip: readReceivedFromIp(value),
        by: readReceivedByHost(value),
        at: Number.isNaN(at) ? null : at,
      }
    })
  return hops.map((hop, index) => {
    const before = hops[index + 1]?.at ?? null
    return {
      ...hop,
      id: index,
      delay: hop.at === null || before === null ? null : hop.at - before,
    }
  })
}
