/** A retention period in words: "Forever", "90 days", "2 years". */
export function retentionDaysLabel(days: number): string {
  if (days === 0) return 'Forever'
  if (days % 365 !== 0) return `${String(days)} days`
  const years = days / 365
  return years === 1 ? '1 year' : `${String(years)} years`
}
