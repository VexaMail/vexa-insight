import { formatShortDate } from '@/formatters/formatShortDate'
import { chartAxisTick } from './chartAxisTick'

/** The day axis of a daily trend. */
export const dateAxisProps = {
  dataKey: 'date',
  tick: chartAxisTick,
  axisLine: false,
  tickLine: false,
  tickFormatter: formatShortDate,
  minTickGap: 24,
} as const
