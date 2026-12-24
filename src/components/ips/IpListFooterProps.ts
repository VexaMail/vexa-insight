export type IpListFooterProps = {
  readonly hasFailed: boolean
  readonly hasMore: boolean
  readonly isLoading: boolean
  /** Text of the button that loads the next page. */
  readonly label: string
  readonly onLoadMore: () => Promise<void>
}
