/** The part of `node:dns` Resolver an SPF evaluation queries through. */
export type SpfDnsResolver = {
  resolve: (hostname: string, rrtype: string) => Promise<unknown[]>
}
