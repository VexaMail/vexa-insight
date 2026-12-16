import type { ipHostnameEnrichments } from '@/lib/db'

/** A completed forward-confirmed reverse DNS outcome, as stored. */
export type FcrdnsStatus = NonNullable<
  (typeof ipHostnameEnrichments.$inferSelect)['fcrdnsStatus']
>
