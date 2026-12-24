/** The second argument of a route or page whose path has a dynamic segment. */
export type RouteParams<Name extends string> = {
  readonly params: Promise<Readonly<Record<Name, string>>>
}
