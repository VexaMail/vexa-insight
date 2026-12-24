/** Body of a refused or failed API request. */
export type ApiErrorBody = {
  readonly error: { readonly code: string; readonly message: string }
}
