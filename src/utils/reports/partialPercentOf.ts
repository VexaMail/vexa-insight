import { percentOf } from './percentOf'

/**
 * `percentOf` that keeps 100% for all and 0% for none: rounding may not turn
 * 4,998 of 5,000 into 100.0%, nor 2 of 5,000 into 0.0%.
 */
export function partialPercentOf(part: number, total: number): number {
  const rate = percentOf(part, total)
  if (part <= 0 || part >= total) return rate
  return Math.min(99.9, Math.max(0.1, rate))
}
