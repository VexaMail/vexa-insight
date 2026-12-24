import {
  MIN_PASSWORD_LENGTH,
  PASSWORD_TOO_SHORT_MESSAGE,
} from '@/constants/auth'
import { CREDENTIALS_REQUIRED_MESSAGE } from '@/constants/users'
import { z } from 'zod'
import { allowedDomainsInputSchema } from './allowedDomainsInputSchema'
import { roleInputSchema } from './roleInputSchema'

export const createUserInputSchema = z.object({
  username: z
    .string({ error: CREDENTIALS_REQUIRED_MESSAGE })
    .min(1, { error: CREDENTIALS_REQUIRED_MESSAGE }),
  password: z
    .string({ error: CREDENTIALS_REQUIRED_MESSAGE })
    .min(1, { error: CREDENTIALS_REQUIRED_MESSAGE })
    .min(MIN_PASSWORD_LENGTH, { error: PASSWORD_TOO_SHORT_MESSAGE }),
  role: roleInputSchema.optional(),
  // Omitted reads as null: a new account sees all domains.
  allowedDomains: allowedDomainsInputSchema.optional(),
})
