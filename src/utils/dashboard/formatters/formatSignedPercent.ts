/**
 * "+12.0%", "-3.4%" or "0.0%": a relative change with its sign. A change too
 * small for one decimal reads "+<0.1%", so only no change at all reads zero.
 */
export function formatSignedPercent(value: number): string {
  if (value === 0) return '0.0%'
  const sign = value > 0 ? '+' : '-'
  const size = Math.abs(value).toFixed(1)
  return size === '0.0' ? `${sign}<0.1%` : `${sign}${size}%`
}
