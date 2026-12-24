import { MAX_RETENTION_DAYS, MIN_RETENTION_DAYS } from '@/constants/retention'
import { z } from 'zod'

/** Days to keep data: 0 forever, otherwise within the accepted range. */
export const retentionDaysSchema = z.union([
  z.literal(0),
  z.number().int().min(MIN_RETENTION_DAYS).max(MAX_RETENTION_DAYS),
])
