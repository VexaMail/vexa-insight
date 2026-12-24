import {
  MIN_PASSWORD_LENGTH,
  PASSWORD_TOO_SHORT_MESSAGE,
} from '@/constants/auth'
import { z } from 'zod'
import { allowedDomainsInputSchema } from './allowedDomainsInputSchema'
import { roleInputSchema } from './roleInputSchema'

export const updateUserInputSchema = z.object({
  username: z.string().optional(),
  // An empty string keeps the current password, as the service reads it.
  password: z
    .string()
    .min(MIN_PASSWORD_LENGTH, { error: PASSWORD_TOO_SHORT_MESSAGE })
    .or(z.literal(''))
    .optional(),
  role: roleInputSchema.optional(),
  // Send null to lift the restriction; omit the field to keep the stored one.
  allowedDomains: allowedDomainsInputSchema.optional(),
})
