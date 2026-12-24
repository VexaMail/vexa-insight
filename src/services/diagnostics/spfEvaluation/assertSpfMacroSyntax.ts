import { expandSpfMacros } from './expandSpfMacros'

/**
 * Throws a permerror when a domain-spec has an invalid macro. Whether one is
 * valid does not depend on the message, so any identity will do.
 */
export function assertSpfMacroSyntax(spec: string): void {
  expandSpfMacros(spec, {
    identity: {
      ip: '192.0.2.1',
      sender: 'postmaster@example.com',
      helo: 'example.com',
    },
    domain: 'example.com',
    validatedName: 'unknown',
  })
}
