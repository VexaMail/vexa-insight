/** NODATA and NXDOMAIN are void answers rather than failures (RFC 7208 4.6.4). */
export function isSpfVoidDnsError(error: unknown): boolean {
  return (
    error instanceof Error &&
    'code' in error &&
    (error.code === 'ENODATA' || error.code === 'ENOTFOUND')
  )
}
