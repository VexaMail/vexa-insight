# Encrypt webhook signing secrets at rest

## Summary

`webhook_endpoints.secret` stores the HMAC signing secret of each webhook
endpoint as plaintext, so a copy of the SQLite file exposes every secret. IMAP
mailbox passwords already use AES-256-GCM through `src/services/crypto`. The
smallest complete fix reuses those helpers: encrypt the secret when an
endpoint is written, decrypt it only at dispatch time, upgrade existing rows
from application code at boot (the same way legacy IMAP passwords are
upgraded), and include the column in key rotation. No schema change and no SQL
migration are needed, because the column is already `text` and the encrypted
blob is a string.

## Current state

- The column is plaintext: `src/lib/db/schema/webhook-endpoints.ts:10`
  declares `secret: text('secret')`.
- Writes:
  - `src/services/notifications/createWebhookEndpoint.ts:20` stores
    `input.secret ?? null` verbatim.
  - `src/services/notifications/updateWebhookEndpoint.ts:19` stores
    `input.secret` verbatim when it is not `undefined` (`null` clears it).
  - Input validation is
    `src/validators/webhooks/webhookEndpointInputSchema.ts:22`
    (`z.string().min(16).max(256).nullable().optional()`); the length limit
    applies to the plaintext, so a longer ciphertext in the column is not
    affected by it.
- Reads:
  - `src/services/notifications/listWebhookEndpoints.ts:6` returns raw rows
    with `db.select().from(webhookEndpoints).all()`.
  - `src/services/notifications/dispatchWebhookEvent.ts:39-41` signs with
    `endpoint.secret` directly:
    `endpoint.secret ? signWebhookPayload(body, endpoint.secret) : null`.
  - `src/services/notifications/signWebhookPayload.ts:3-6` is
    `createHmac('sha256', secret).update(body)`, so signing needs the
    plaintext. A hash of the secret is therefore not an option.
  - `app/api/v1/admin/webhooks/route.ts:17` and `:51` replace the secret with
    `'••••••••'` in the GET list and POST response (`...row` is spread first,
    then overridden). The `[id]` route returns no row. So the API already never
    returns the stored value.
  - Settings UI: `src/utils/settings/toWebhookForm.ts:14` only tests
    `endpoint.secret !== null`;
    `src/components/settings/WebhookEndpointRow.tsx:30-36` shows "Unsigned" or
    "Signed" plus the masked value from the API.
    `src/components/settings/WebhookSecretField.tsx:10` states the stored
    secret is never sent to the browser.
- Row type: `src/types/notifications/WebhookEndpointRow.ts:7` has
  `secret: string | null`.
- Mailbox password encryption helpers:
  - `src/services/crypto/encryptSecret.ts:11` `encryptSecret(plaintext, key)`
    returns `v1:<iv>|<tag>|<ct>`; an empty string returns `''` (line 12).
  - `src/services/crypto/decryptSecret.ts:11` `decryptSecret(blob, key)`
    returns an unprefixed value unchanged (line 13), so legacy plaintext keeps
    working; a malformed blob throws.
  - `src/services/crypto/isEncrypted.ts` detects the `v1:` shape.
  - `src/services/settings-store/resolveSecretKey.ts:15` returns the key from
    the environment only (`SECRET_KEY`), or `null`; ADR 0010 explains why there
    is no database fallback. Releases up to 0.2.2 also kept a copy in the
    `app_settings.secret_key` column. `purgeStoredSecretKey`
    (`src/services/settings-store/purgeStoredSecretKey.ts:23`, called from
    `src/services/config/getConfig.ts:26`) blanks that copy only when it equals
    the environment value and otherwise only logs an error, leaving the column
    in place. So an older deployment can still hold a key in the database, but
    no current code path reads it.
  - `src/services/settings-store/decryptStoredPassword.ts:11-23` is the
    precedent for a missing key: an encrypted value with no key is a hard
    error with an actionable message.
- Boot-time upgrade precedent:
  `src/services/settings/encryptLegacyImapPasswords.ts:15-32` walks rows,
  skips empty and already-encrypted values, and re-writes the rest; it returns
  early when no key is set (line 18). It runs from `instrumentation.ts:34-47`
  (the `if (installed)` block), wrapped in a `try/catch` that logs a warning.
- Key rotation: `src/services/settings/reencryptStoredSecrets.ts:21-72` moves
  IMAP passwords, the AI key and SNDS secrets (`:69`) to the new key.
  Webhook secrets are absent, so after this change a rotation would orphan
  them. `test/reencryptStoredSecrets.test.ts` is the existing test for that
  function. Callers: `src/services/recovery/rotateEncryptionKey.ts:31`.
- Migrations: `docs/MIGRATIONS.md` rule 4 makes numbered files append-only and
  says `scripts/check-migrations.sh` bans destructive SQL. The latest file in
  `drizzle/` is `0045_domain_diagnostics.sql`. A row-by-row encryption cannot be
  expressed in SQL: SQLite has no AES-GCM, and the key is supplied by the
  environment at run time (a stale copy in `app_settings.secret_key` on old
  databases would not change that, and it is not read by the app).

## Design

Encrypt on write, decrypt on dispatch, upgrade lazily at boot.

1. New `src/services/notifications/encryptWebhookSecret.ts`: given a secret or
   `null` and a key, return `null` for `null`/empty and
   `encryptSecret(secret, key)` otherwise. Create and update call it for any
   non-null secret. When `resolveSecretKey()` returns `null`, throw a clear
   error rather than storing plaintext, mirroring the "hard error" rule in
   `decryptStoredPassword`.
2. New `src/services/notifications/readWebhookSecret.ts`: given a row's
   `secret` and the key, return the plaintext via `decryptSecret`, or `null`.
   `dispatchWebhookEvent` calls it right before signing and passes the result to
   `signWebhookPayload` (unchanged). Because `decryptSecret` passes plaintext
   through, instances that have not yet been upgraded keep signing correctly.
3. If the stored value is encrypted and no key is available, or decryption
   fails (wrong key), the dispatch for that endpoint must not send an unsigned
   request. Record `lastStatus: 'error'` and a `lastError` such as
   "signing secret cannot be decrypted", and skip delivery for that endpoint
   only. Sending unsigned would silently downgrade the receiver's
   authentication, which is worse than failing.
4. New `src/services/notifications/encryptLegacyWebhookSecrets.ts`: a copy of
   the IMAP upgrade loop for `webhook_endpoints`, returning `{ migrated }`.
   Wire it into `instrumentation.ts` next to the IMAP upgrade, with its own
   `try/catch` and log line. It is idempotent and skips when no key is set.
5. Add the webhook table to `reencryptStoredSecrets`. Put the loop in a new
   `src/services/notifications/reencryptWebhookSecrets.ts` (matching the
   `reencryptSndsSecrets` split) and add its count to `moved`.
6. Key location, both cases. Every new code path gets the key only from
   `resolveSecretKey()`; none reads `app_settings.secret_key`. Deployments that
   still carry a database copy of the key behave as follows: if it equals
   `SECRET_KEY`, the copy is blanked at first config load and nothing else
   changes; if it differs (an in-app rotation done before 0.2.3), the
   environment key is the wrong one for existing ciphertext, and the operator
   must set `SECRET_KEY` to the database value before this change is useful.
   Until then the legacy upgrade encrypts with the environment key, which
   would make the IMAP and webhook ciphertext disagree. `purgeStoredSecretKey`
   returns `void` and only logs the mismatch, so a guard in the boot upgrade
   would need its own comparison of the column with the environment key, or a
   return value added to that function. Not verified: whether such
   deployments exist in practice.
7. Leave the API and UI as they are: the masking already prevents the stored
   value from leaving the server. `WebhookEndpointRow.secret` keeps its type; it
   now holds a ciphertext or, until the boot upgrade runs, a legacy plaintext.

Alternatives rejected:

- A SQL migration that encrypts rows: impossible without the key in SQL, and
  `docs/MIGRATIONS.md` forbids rewriting applied files.
- A new column (for example `secret_encrypted`) with expand and contract:
  unnecessary, because `decryptSecret`'s prefix check already distinguishes old
  and new values within one column. It would add a second migration and a
  release gap for no benefit.
- Storing a hash of the secret: signing requires the plaintext.
- Encrypting inside `listWebhookEndpoints` (a transparent repository layer):
  hides the decrypt from callers that never need plaintext, but it would decrypt
  every row for the list API too. Keeping decrypt at the single signing site is
  smaller and keeps plaintext in memory briefly.

## Data model

No change. `webhook_endpoints.secret` stays `text` and nullable. The value
format changes from plaintext to the existing `v1:<iv>|<tag>|<ct>` blob, which
is applied by application code at boot, not by a Drizzle migration. No file is
added under `drizzle/`, so `pnpm run check:migrations` is unaffected. The
mixed state (some rows plaintext, some encrypted) is valid and handled by
`decryptSecret`, which makes a rollback to the previous app release the one
unsafe direction: that release would sign with the ciphertext string. Note this
in the release notes.

## Steps

1. Add `encryptWebhookSecret.ts` and `readWebhookSecret.ts` under
   `src/services/notifications/` (one exported function per file) and export
   them from `src/services/notifications/index.ts` only if other layers need
   them.
2. Change `createWebhookEndpoint.ts:20` and `updateWebhookEndpoint.ts:19` to
   store the encrypted value; keep `null` for "no secret" and for the clear
   toggle.
3. Change `dispatchWebhookEvent.ts:39-41` to read the plaintext through
   `readWebhookSecret` and handle the failure case from design point 3.
4. Add `encryptLegacyWebhookSecrets.ts` and call it from `instrumentation.ts`
   after the IMAP upgrade (inside the `if (installed)` block).
5. Add `reencryptWebhookSecrets.ts` and call it from
   `reencryptStoredSecrets.ts` before the final return.
6. Add tests (see below), then run `pnpm run check`.
7. Mention in `docs/adr/0002-encrypted-imap-credentials-at-rest.md` or a short
   new ADR that webhook secrets share the same key and rotation flow. Optional.
8. Close the backlog task with evidence.

## Acceptance checks

- New `test/webhookSecretEncryption.test.ts`, with these cases:
  - Creating an endpoint with a secret stores a value that starts with `v1:`
    and is not equal to the input.
  - `PATCH` with a new secret re-encrypts; with `null` clears; with `undefined`
    leaves the stored value untouched.
  - `dispatchWebhookEvent` sends an `x-vexa-signature` header
    (`src/services/notifications/deliverWebhook.ts:18`) equal to
    `signWebhookPayload(body, plaintext)` for an encrypted row and for a legacy
    plaintext row.
  - An encrypted row with no `SECRET_KEY` records an error and sends nothing.
  - `encryptLegacyWebhookSecrets` upgrades plaintext rows, skips `null` and
    already-encrypted rows, and a second run migrates zero.
- Extend `test/reencryptStoredSecrets.test.ts` so a webhook secret survives a
  rotation and signs correctly with the new key.
- `GET /api/v1/admin/webhooks` still returns `••••••••` or `null` only.
- `pnpm run check:ci` passes.
- Manual: `sqlite3` on a test database shows no plaintext secret in the table
  after boot (use a synthetic database, never real data).

## Risks and open questions

- Instances with no `SECRET_KEY` set: `reportMissingSecretKey` exists for that
  case; creating a secret then fails with a clear message. Decide whether that
  is acceptable or whether to allow plaintext with a warning. The recommendation
  is to fail, since the point of the change is not to store plaintext.
- A deployment whose only copy of the right key is in
  `app_settings.secret_key` (see design point 6) must fix `SECRET_KEY` first;
  creating a webhook secret there would encrypt with the wrong key.
- Key rotation and recovery tooling must include the new column in the same
  change, or the first rotation silently breaks signing.
- Rolling back to the previous release after the boot upgrade breaks signing
  until secrets are re-entered (see Data model).
- Freed SQLite pages can still hold the old plaintext after the update; ADR
  0010 makes the same point for the old key. A one-off `VACUUM` is not part of
  this spec.
- Decrypt cost per dispatch (one AES-GCM and one HKDF per endpoint) was not
  measured; it is expected to be negligible.
