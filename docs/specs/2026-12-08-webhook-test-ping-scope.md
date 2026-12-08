# Scope the webhook test ping to the endpoint in the URL

## Summary

`POST /api/v1/admin/webhooks/[id]` is the "Test" action in the settings UI. It
parses the id and then ignores it: `dispatchWebhookEvent` sends `test.ping` to
every enabled endpoint subscribed to that event, so testing one endpoint
delivers a signed payload to all of them. A candidate fix already exists on
`bot/b88e81c9-post-api-v1-admin-webhooks-id-te-revision` (two commits, built
on an old base). It adds an optional `onlyEndpointId` argument, passes the id
from the route, corrects the UI copy and adds two tests. The recommended path
is to land that source change on current `main` (cherry-picking the code and
test files only, because its backlog edits target files that no longer exist),
and add one missing piece: an explicit result when the id matches nothing
eligible.

## Current state

- The route handler ignores the id after parsing it. In
  `app/api/v1/admin/webhooks/[id]/route.ts:72-98` the `POST` handler computes
  `numericId` (lines 80-86) and then calls
  `dispatchWebhookEvent('test.ping', { note, endpointId: numericId }, [])`
  (lines 88-95). `numericId` only appears in the payload data, not as a
  filter. The response is always `{ data: { dispatched: true } }` (line 96).
- `src/services/notifications/dispatchWebhookEvent.ts:13-26` takes
  `(event, data, retryDelaysMs?)` and builds its target list with
  `listWebhookEndpoints().filter(...)` over `e.enabled` and the `e.events`
  list.
  There is no per-endpoint parameter. It returns early with no result when the
  list is empty (line 26).
- The only other caller is
  `src/services/notifications/fireAndForgetDispatch.ts:11`, which must keep
  broadcasting. No test file for `dispatchWebhookEvent` or the
  route exists on `main` (`git ls-files test` finds no `dispatchWebhookEvent` or
  `webhookTestPing` file).
- UI copy states the broadcast behaviour:
  - `src/components/settings/WebhookTestButton.tsx:5-8` (doc comment) says the
    API delivers to every enabled subscribed endpoint.
  - `src/components/settings/WebhookTestButton.tsx:25` (tooltip) says "Send
    test.ping to every enabled endpoint subscribed to it".
  - `src/hooks/settings/useWebhooksSection.ts:34` (notice) says "Sent test.ping
    to every enabled endpoint subscribed to it; the last delivery below shows
    the answer."
  - The button is disabled unless the endpoint is enabled and lists `test.ping`
    (`WebhookTestButton.tsx:14`, `:21`).
- OpenAPI text is neutral: `src/services/api/openapi/webhookPaths.ts:80`
  summarises the operation as "Dispatch a test ping to the endpoint" with only
  200/400/401 responses (lines 81-85).
- Permission: the handler requires `settings:write` (route line 77).

### What the candidate branch already does

Branch `bot/b88e81c9-post-api-v1-admin-webhooks-id-te` has one commit
(`afa7463`); the `-revision` branch adds `01a0061` on top. Both sit on merge
base `ef2faf9`, which is 20 commits behind `main` (`git rev-list --count`).
Read with `git diff main...<branch>`:

- `afa7463` ("send the test ping only to the endpoint in the URL"):
  - `dispatchWebhookEvent.ts`: new fourth parameter `onlyEndpointId?: number`
    and the filter term
    `(onlyEndpointId === undefined || e.id === onlyEndpointId) &&`, still
    combined with enabled and subscribed.
  - Route: passes `numericId` as the fourth argument.
  - `test/dispatchWebhookEvent.test.ts` (new, 46 lines): default delivers to two
    mocked endpoints; `onlyEndpointId = 2` delivers to one and checks its URL.
  - Edits `TODO.md` and `TODO_LOG.md`.
- `01a0061` ("say Test pings one endpoint and cover the POST route"), which is
  the answer to the first review (the review text itself is not stored in the
  repository; this is inferred from the backlog note that the first review asked
  for UI copy and route coverage, and from what the second commit changes):
  - Updates the three UI strings listed above to "this endpoint".
  - Adds `test/webhookTestPingRoute.test.ts` (new, 49 lines): imports the route
    `POST` with `withApiAuth` and `requirePermission` mocked, two eligible
    endpoints, id `2` in the URL, expects status 200 and exactly one delivery to
    the second URL.
- Net effect of the `-revision` branch against `main` (`git diff --stat
  main...<branch>`): 8 files, 115 insertions and 10 deletions, of which only
  the two TODO files are unusable on current `main`.
- Not covered by the branch: an id that does not exist, is disabled or is not
  subscribed still returns 200 and `dispatched: true` with nothing sent; the
  OpenAPI document is unchanged; the 400 path for a non-numeric id has no test.
- Conflict risk: its changes to `TODO.md` and `TODO_LOG.md` cannot apply,
  because `main` moved the backlog to `todo/` (commit `b25f58b`). Taking the
  branch whole would resurrect deleted files.

## Design

1. Add `onlyEndpointId?: number` to `dispatchWebhookEvent` exactly as the
   candidate does. It is the smallest change, keeps `fireAndForgetDispatch`
   untouched, and needs no new file.
2. Pass `numericId` from the route.
3. Make the route honest about the result. Have `dispatchWebhookEvent` return
   the number of endpoints it attempted (`Promise<number>`; the early return at
   line 26 returns `0`). The route answers `404` with a `NOT_FOUND` style error
   when the count is `0`, and `{ dispatched: true }` otherwise. The current
   unconditional success hides "nothing was sent", which is the situation a
   user hits when the endpoint is paused. Check the project's existing error
   code names in `app/api/v1/**` before choosing one.
4. Update the three UI strings as the candidate does, and add `404` to the
   OpenAPI response list in `webhookPaths.ts:80-86`.
5. Keep the test ping single-attempt (`[]` retry list), as it is now.

Alternatives rejected:

- A separate `sendWebhookTestPing(id)` service that bypasses
  `dispatchWebhookEvent`: duplicates signing, delivery and the last-status
  update.
- Filtering in the route after `listWebhookEndpoints`: the route must stay thin
  and the status write lives in the dispatch function.
- Merging the branch as is: stale base, deleted backlog files, no result for an
  ineligible id.

## Data model

No change. The fix only filters which rows are read; no column or migration is
involved.

## Steps

1. Cherry-pick, onto current `main`, only the code and test files of the two
   branch commits (`dispatchWebhookEvent.ts`, the route,
   `WebhookTestButton.tsx`, `useWebhooksSection.ts` and the two new tests),
   for example with
   `git cherry-pick -n` and then dropping `TODO.md` and `TODO_LOG.md` from the
   index. Resolve any conflict in `dispatchWebhookEvent.ts` against the current
   file.
2. Add the attempted-count return value and the `404` branch from design
   point 3; add the `404` entry to `webhookPaths.ts`.
3. Extend `test/webhookTestPingRoute.test.ts` with: unknown id returns 404 and
   nothing is delivered; disabled endpoint returns 404; endpoint not subscribed
   to `test.ping` returns 404; non-numeric id returns 400.
4. Run the affected tests, then `pnpm run check:ci`.
5. Close the backlog task with evidence, and delete the two `bot/b88e81c9-*`
   branches only after the fix is on `origin/main` and the diff of unique work
   is confirmed empty.

## Acceptance checks

- `test/dispatchWebhookEvent.test.ts`: "delivers to every subscribed endpoint by
  default" and "delivers only to the requested endpoint".
- `test/webhookTestPingRoute.test.ts`: pings only endpoint 2 when two are
  eligible (status 200, one delivery); the ineligible and unknown cases above
  return 404 with zero deliveries; non-numeric id returns 400.
- `rg -n "every enabled endpoint" src` returns nothing.
- Existing broadcast behaviour is unchanged: a domain event still reaches every
  subscribed endpoint (the default path test above).
- Observable: with two enabled endpoints in a test database, pressing Test on
  one changes only that row's `last_dispatch_at` and `last_status`.
- `pnpm run check:ci` passes.

## Risks and open questions

- Changing the return type of `dispatchWebhookEvent` to a count touches
  `fireAndForgetDispatch.ts:11`, which awaits it and ignores the value; this
  should compile unchanged, but it is not verified.
- A `404` for a paused endpoint changes the API contract slightly (previously
  200). The settings UI already blocks the call for ineligible endpoints, so
  the visible effect should be confined to direct API callers. Decide between
  `404` and `409` for "exists but not eligible".
- The route and dispatch tests mock the database module, which couples them to
  its shape; the branch tests use the same approach, so this spec keeps it. A
  real in-memory database (`test/setup/setupTestDb`) is the alternative.
- The first review's exact wording was not available; the inference above comes
  from the commit contents.
