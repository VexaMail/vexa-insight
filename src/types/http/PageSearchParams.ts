/** The query string of a page, as Next.js hands it over. */
export type PageSearchParams = {
  readonly [key: string]: string | string[] | undefined
}
