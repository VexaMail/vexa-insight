/** A complaint rate fraction as a percentage; "< 0.1%" for an upper bound. */
export function formatSndsRate(
  rate: number | null,
  isUpperBound: boolean,
): string {
  if (rate === null) return '-'
  const percent = (rate * 100).toFixed(2)
  return isUpperBound ? `< ${String(Number(percent))}%` : `${percent}%`
}
