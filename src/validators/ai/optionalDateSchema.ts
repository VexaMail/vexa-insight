import { z } from 'zod'

/** A date the server can read; missing or empty means no limit. */
export const optionalDateSchema = z
  .string()
  .refine((value) => value === '' || !Number.isNaN(Date.parse(value)))
  .nullish()
