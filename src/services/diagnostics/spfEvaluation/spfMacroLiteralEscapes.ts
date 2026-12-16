/** The `%%`, `%_` and `%-` escapes of RFC 7208 section 7.1. */
export const SPF_MACRO_LITERAL_ESCAPES: Readonly<Record<string, string>> = {
  '%': '%',
  _: ' ',
  '-': '%20',
}
