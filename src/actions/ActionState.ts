export type ActionState =
  | {
      error: string
      /** The password was right and the account also needs a code. */
      needsCode?: boolean
    }
  | undefined
