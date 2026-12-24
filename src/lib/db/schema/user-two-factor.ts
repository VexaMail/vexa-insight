import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core'
import { users } from './UsersTable'

/**
 * The authenticator app of an account that signs in with a password. The row
 * exists from the moment the setup starts; it counts once `enabledAt` is set.
 */
export const userTwoFactor = sqliteTable('user_two_factor', {
  userId: text('user_id')
    .primaryKey()
    .references(() => users.id, { onDelete: 'cascade' }),
  /** Base32, encrypted with the instance key. */
  secret: text('secret').notNull(),
  enabledAt: integer('enabled_at', { mode: 'timestamp' }),
  /** The time step of the last accepted code: a code works only once. */
  lastStep: integer('last_step').notNull().default(0),
  /** SHA-256 digests of the recovery codes not used yet. */
  recoveryCodes: text('recovery_codes', { mode: 'json' })
    .$type<string[]>()
    .notNull(),
})
