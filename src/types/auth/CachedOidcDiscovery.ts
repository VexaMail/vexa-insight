import type { OidcDiscovery } from './OidcDiscovery'

export type CachedOidcDiscovery = { fetchedAt: number; doc: OidcDiscovery }
