/** A failed answer as the browser reads it, trusting none of its fields. */
export type ApiFailureBody = {
  readonly error?: { readonly code?: string; readonly message?: string }
}
