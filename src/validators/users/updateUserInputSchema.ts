import {
  MIN_PASSWORD_LENGTH,
  PASSWORD_TOO_SHORT_MESSAGE,
} from '@/constants/auth'
import { z } from 'zod'
import { roleInputSchema } from './roleInputSchema'

export const updateUserInputSchema = z.object({
  username: z.string().optional(),
  // An empty string keeps the current password, as the service reads it.
  password: z
    .string()
    .min(MIN_PASSWORD_LENGTH, { message: PASSWORD_TOO_SHORT_MESSAGE })
    .or(z.literal(''))
    .optional(),
  role: roleInputSchema.optional(),
  // Omit the field (or send null) to lift the restriction. An empty array is
  // rejected rather than stored: `getAllowedDomainIds` reads it as deny-all,
  // which is almost never what an admin meant, and the modal already blocks it.
  allowedDomains: z
    .array(z.string())
    .min(1, {
      message:
        'Specify at least one allowed domain, or omit the field for all domains',
    })
    .optional(),
})
