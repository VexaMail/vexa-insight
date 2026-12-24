/** The per-process store of remembered DNS answers, by kind and domain. */
export type DiagnosticsCacheHolder<T = unknown> = {
  __vexaDiagnosticsCache?: Map<
    string,
    { readonly expiresAt: number; readonly value: T }
  >
}
