/** The resolver's error code, for the temperror reason. */
export function spfDnsErrorCode(error: unknown): string {
  return error instanceof Error &&
    'code' in error &&
    typeof error.code === 'string'
    ? error.code
    : 'EUNKNOWN'
}
