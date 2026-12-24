import type { PageSearchParams } from './PageSearchParams'
import type { RouteParams } from './RouteParams'

/** The props of a page that reads its path and its query string. */
export type PageProps<Name extends string> = RouteParams<Name> & {
  readonly searchParams: Promise<PageSearchParams>
}
