/** Messages of one group as the database adds them up; null is "unknown". */
export type ReportsGroupTotals = {
  readonly key: string | null
  readonly messages: number
  readonly passingMessages: number
  readonly sources: number
  readonly hostname: string | null
  readonly countryCode: string | null
}
