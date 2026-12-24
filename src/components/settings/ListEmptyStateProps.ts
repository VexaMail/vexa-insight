export type ListEmptyStateProps = {
  readonly loading: boolean
  /** The list could not be read, so whether it is empty is unknown. */
  readonly failed?: boolean
  readonly loadingLabel: string
  readonly title: string
  readonly hint: string
}
