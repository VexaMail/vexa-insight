/**
 * Removes the namespace prefix of a `<ns:feedback>` root from every element
 * that shares it. Other prefixes stay, so an extension element cannot pass for
 * a standard one.
 */
export function stripRootPrefix(xml: string): string {
  // Declarations and comments start with `<?` or `<!`, so this is the root.
  const root = /<([A-Za-z_][\w.-]*)(:feedback(?=[\s/>]))?/.exec(xml)
  const prefix = root?.[1]
  if (prefix === undefined || root?.[2] === undefined) return xml
  return xml.replaceAll(`<${prefix}:`, '<').replaceAll(`</${prefix}:`, '</')
}
