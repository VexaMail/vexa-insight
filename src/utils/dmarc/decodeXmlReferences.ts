import { isXmlCharacter } from './isXmlCharacter'
import { XML_PREDEFINED_ENTITIES } from './xmlPredefinedEntities'

/**
 * Decodes the predefined entities and character references of an XML text in a
 * single pass. One that names no XML character stays as written.
 */
export function decodeXmlReferences(text: string): string {
  return text.replaceAll(
    /&(?:(amp|apos|gt|lt|quot)|#(\d{1,7})|#x([\da-fA-F]{1,6}));/g,
    (reference, name?: string, decimal?: string, hex?: string) => {
      if (name) return XML_PREDEFINED_ENTITIES[name] ?? reference
      const code = decimal ? Number(decimal) : Number.parseInt(hex ?? '', 16)
      return isXmlCharacter(code) ? String.fromCodePoint(code) : reference
    },
  )
}
