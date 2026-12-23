import {
  MIN_PASSWORD_LENGTH,
  PASSWORD_TOO_SHORT_MESSAGE,
} from '@/constants/auth'
import { CREDENTIALS_REQUIRED_MESSAGE } from '@/constants/users'
import { z } from 'zod'
import { roleInputSchema } from './roleInputSchema'

export const createUserInputSchema = z.object({
  username: z
    .string({ error: CREDENTIALS_REQUIRED_MESSAGE })
    .min(1, { message: CREDENTIALS_REQUIRED_MESSAGE }),
  password: z
    .string({ error: CREDENTIALS_REQUIRED_MESSAGE })
    .min(1, { message: CREDENTIALS_REQUIRED_MESSAGE })
    .min(MIN_PASSWORD_LENGTH, { message: PASSWORD_TOO_SHORT_MESSAGE }),
  role: roleInputSchema.optional(),
  // See updateUserInputSchema: an empty allow-list means deny-all, never
  // "unrestricted", so it is a validation error rather than a stored value.
  allowedDomains: z
    .array(z.string())
    .min(1, {
      message:
        'Specify at least one allowed domain, or omit the field for all domains',
    })
    .optional(),
})
