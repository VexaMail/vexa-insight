/** A typed recovery code without its dash, spaces or capitals. */
export function normalizeRecoveryCode(typed: string): string {
  return typed.toLowerCase().replaceAll(/[^a-z2-7]/g, '')
}
