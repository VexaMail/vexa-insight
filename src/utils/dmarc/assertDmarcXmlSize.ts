import { MAX_DMARC_MARKUP } from './maxDmarcMarkup'
import { MAX_DMARC_RECORDS } from './maxDmarcRecords'
import { occursMoreThan } from './occursMoreThan'

/**
 * Rejects XML that would cost the parser seconds and gigabytes, by counting its
 * markup first. A small compressed attachment can expand to millions of tags.
 */
export function assertDmarcXmlSize(rawXml: string): void {
  if (occursMoreThan(rawXml, '<record', MAX_DMARC_RECORDS)) {
    throw new Error('Invalid DMARC XML: too many records')
  }
  if (occursMoreThan(rawXml, '<', MAX_DMARC_MARKUP)) {
    throw new Error('Invalid DMARC XML: too many elements')
  }
}
