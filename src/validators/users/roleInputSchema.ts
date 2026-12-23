import type { Role } from '@/types/auth'
import { z } from 'zod'

/** A role the RBAC table knows; any other string is a validation error. */
export const roleInputSchema = z.enum([
  'admin',
  'operator',
  'viewer',
  'user',
] satisfies readonly Role[])
