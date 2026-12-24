import { UNTRUSTED_DATA_TAG } from './untrustedDataTag'

/** Marks text as data. The tag name inside it is altered so it cannot end the block. */
export function wrapUntrustedData(text: string): string {
  const safeText = text.replace(/untrusted_data/gi, 'untrusted-data')
  return `<${UNTRUSTED_DATA_TAG}>\n${safeText}\n</${UNTRUSTED_DATA_TAG}>`
}
