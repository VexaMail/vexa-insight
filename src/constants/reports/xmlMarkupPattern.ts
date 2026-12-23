/**
 * Matches an XML comment or a tag, including one truncated at end of line. An
 * unclosed comment takes the rest of the line, so no opener is scanned twice.
 */
export const xmlMarkupPattern = /<!--[\s\S]*?(?:-->|$)|<[^>]*>?/g
