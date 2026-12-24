import type { z } from 'zod'
import type { ownSenderInputSchema } from './ownSenderInputSchema'

export type OwnSenderInput = z.infer<typeof ownSenderInputSchema>
