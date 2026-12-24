import type { z } from 'zod'
import type { ownSenderUpdateSchema } from './ownSenderUpdateSchema'

export type OwnSenderUpdate = z.infer<typeof ownSenderUpdateSchema>
