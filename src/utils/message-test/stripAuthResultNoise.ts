/**
 * An Authentication-Results value without comments and quoted `reason=`
 * text, either of which may contain `;` or `=` and break clause parsing.
 */
export function stripAuthResultNoise(authResults: string): string {
  return authResults
    .replace(/\([^()]*\)/g, ' ')
    .replace(/\breason\s*=\s*"[^"]*"/gi, ' ')
}
