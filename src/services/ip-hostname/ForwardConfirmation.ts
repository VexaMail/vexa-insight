/** What the forward lookups of an address's PTR names established. */
export type ForwardConfirmation =
  | { status: 'confirmed'; confirmedName: string }
  | { status: 'mismatch' }
  | { status: 'failed'; error: string }
