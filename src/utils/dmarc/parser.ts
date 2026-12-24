import { XMLParser } from 'fast-xml-parser'
import { decodeXmlReferences } from './decodeXmlReferences'

export const parser = new XMLParser({
  ignoreAttributes: true,
  parseTagValue: false,
  trimValues: true,
  // Entities a document declares stay off; the ones every XML text may use are
  // decoded here, once, so a value cannot expand into more references.
  processEntities: false,
  tagValueProcessor: (_name, value) => decodeXmlReferences(value),
})
