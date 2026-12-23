import type { Permission } from '@/types/auth'

/**
 * Permissions granted to a request authenticated with the shared
 * `SECRET_KEY` (see `services/credentials/hasValidApiKey.ts`).
 *
 * The key is a single secret shared by every automation client, so it is
 * deliberately NOT the `admin` role on routes checked by permission: it can
 * move report data and read configuration, but it cannot create or modify
 * users, change their roles, or read the audit log.
 *
 * Domain scoping is unaffected: a valid key stays unrestricted in
 * `getAllowedDomainIds`, otherwise every domain-scoped query returns nothing
 * to API callers.
 *
 * This list does not limit routes gated by `requireAdminAuth`, which accept the
 * key itself: settings writes (mailbox credentials included), AI, reputation
 * and GeoIP settings, poll control and applying an update. A leaked key is
 * therefore an administrator-level leak for configuration.
 */
export const API_KEY_PERMISSIONS: ReadonlyArray<Permission> = Object.freeze([
  'reports:read',
  'reports:write',
  'settings:read',
  'ai:invoke',
])
