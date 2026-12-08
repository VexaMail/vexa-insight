# Machine-first access surface for agents

## Summary

Agents (scripts, CLIs, MCP clients) need to query an instance for per-domain
pass and fail, failing sources, alignment detail and ingestion health without
driving the UI. The first layer, a JSON API under `/api/v1`, mostly exists. The
gaps are narrower than the backlog item says: the OpenAPI document describes
only a handful of the routes, and the only credential is the shared admin token
derived from `SECRET_KEY`, which also carries write permissions. This spec
recommends: (1) finish the REST layer by documenting the read routes and adding
a small `/api/v1/agent` summary route only where no existing query fits; (2)
decide the credential model first, because a read-only agent key is the real
blocker; (3) ship the CLI and MCP layers as thin wrappers in a later step. The
owner must make the one decision stated at the end.

## Current state

Routes. The `/api/v1` tree is under `app/api/v1/`. Read routes that already
return agent-relevant JSON (every one wrapped in `withApiAuth`):

- `GET /api/v1/domains`, `app/api/v1/domains/route.ts:5-8`, returns
  `{ data: DomainRow[] }` from `getDomains`
  (`src/services/reports/getDomains.ts:9`).
- `GET /api/v1/domains/summary`, `app/api/v1/domains/summary/route.ts:7-15`,
  takes `from`/`to` and calls `getDomainsSummaryAll`.
- `GET /api/v1/domains/{id}/stats`,
  `app/api/v1/domains/[domainId]/stats/route.ts:20-34`, returns
  `totalMessages`, `passedCount`, `failedCount`, `passRatePercent`.
- `GET /api/v1/domains/{id}/sources`,
  `app/api/v1/domains/[domainId]/sources/route.ts:30-43`, returns source IPs
  with message counts, `?days=` and `?format=csv`.
- `GET /api/v1/domains/{id}/timeline`,
  `app/api/v1/domains/[domainId]/timeline/route.ts:11-31`, daily DMARC results
  with DNS, source and operator events (`?days=`, default 90).
- `GET /api/v1/domains/{id}/dns`,
  `app/api/v1/domains/[domainId]/dns/route.ts:31-35`, monitored DNS records.
- `GET /api/v1/stats`, `stats/by-org`, `stats/spf-dkim`, `stats/top-ips`,
  `stats/trend` (`app/api/v1/stats/**/route.ts`), all date-range aggregates;
  `top-ips` is fixed at 15 rows (`app/api/v1/stats/top-ips/route.ts:6`).
- `GET /api/v1/reports` (`app/api/v1/reports/route.ts:17-60`), paginated, by
  `domainId`, `org`, `domain` or date range.
- `GET /api/v1/poll-status` (`app/api/v1/poll-status/route.ts:12-24`), the
  ingestion health feed, and `GET /api/v1/metrics` (Prometheus text,
  `app/api/v1/metrics/route.ts:6-18`).
- `GET /api/v1/sources/reviews` and `GET /api/v1/issues/events` also call
  `requirePermission('reports:read')`
  (`app/api/v1/sources/reviews/route.ts:20`,
  `app/api/v1/issues/events/route.ts:15`).

Documentation. `/api/v1/openapi.json` is served by `buildOpenApiDocument`
(`app/api/v1/openapi.json/route.ts:4-9`). The document only merges four path
groups: observability, admin jobs, webhooks and TLS-RPT
(`src/services/api/buildOpenApiDocument.ts:38-43`). The path files declare
health, metrics, `admin/webhooks` (and `admin/webhooks/{id}`),
`admin/trigger-poll`, `admin/update-check`, `admin/apply-update` and `tlsrpt` (`src/services/api/openapi/*Paths.ts`). None
of the domain, stats, reports or sources routes listed above is in the
document. The backlog triage note (2026-12-08) that says `/api/v1` "serves
domains, ips, reports, sources, stats and issues with openapi.json and /docs" is
true for the routes and false for the specification. There is also no
`/api/v1/ips` list route: only `ips/[ip]/network` and `ips/[ip]/hostname` exist.
`/docs` is a public route (`src/utils/proxy/publicRoutes.ts:1`) rendering that
document (`src/utils/docs/mountApiReference.ts:8`); the viewer's own MCP and
agent features are explicitly disabled (`:11-15`).

Authentication today.

- The token is derived, not stored: `apiToken: deriveApiToken(secretKey)`
  (`src/lib/config/rowToConfig.ts:44`), HKDF-SHA256 from `SECRET_KEY`
  (`docs/adr/0010-secret-key-is-environment-only.md:51-54`).
- `withApiAuth` runs `requireSameOrigin`, then `requireAdminAccess` by default
  (`src/services/api/withApiAuth.ts:6-22`). `requireAdminAccess` accepts
  `x-api-key` or `Authorization: Bearer` equal to `config.apiToken`, or any
  valid session (`src/services/api/requireAdminAccess.ts:9-28`). A session of
  any role passes this gate.
- Permission checks are separate. `requirePermission` checks a session role, or
  for a valid key checks `API_KEY_PERMISSIONS`
  (`src/services/auth/requirePermission.ts:22-42`). That list is
  `reports:read`, `reports:write`, `settings:read`, `ai:invoke`
  (`src/constants/auth/apiKeyPermissions.ts:20-25`).
- A key request is unrestricted over domains: `getAllowedDomainIds` returns null
  for a valid key (`src/services/auth/domainAccess.ts:24`).
- Routes behind `requireAdminAuth` check the raw key only
  (`src/services/api/requireAdminAuth.ts:19-28`).
- ADR 0001 states that finer-grained keys need their own ADR
  (`docs/adr/0001-default-deny-api-surface.md`, Consequences section).
- Structural tests: `test/apiAuthSmoke.test.ts` (auth on every route) and
  `test/apiRbacSmoke.test.ts` (mutating routes need a permission). The header
  comment of the latter still says the shared key "maps to the `admin` role"
  (`test/apiRbacSmoke.test.ts:11-13`), which is stale since the fixed
  `API_KEY_PERMISSIONS` set replaced that.

Consequence: the one key an agent can hold today can also call
`reports:write` routes (source reviews `PUT`, issue events `POST`) and
`ai:invoke`, which spends the operator's AI quota. A "read-only" agent cannot
be expressed.

Related items. t-b5583e84 (per-user API keys) is blocked on four owner answers:
scoping model, rotation and revocation UX, migration of the shared key, and
where hashed keys live in the schema. Its notes say the shared key stopped
mapping to `admin` on 2026-07-26.

No MCP code and no CLI exist in the repository. The only `mcp` hits outside
backlog files are the changelog, the disabled viewer option and its option
type (`CHANGELOG.md:725`, `src/utils/docs/mountApiReference.ts:15`,
`src/types/docs/ApiReferenceOptions.ts`) and the repository guidance files.

## Design

Three layers, as the backlog item says, each a thin client of the one below.

Layer A, REST. Keep `/api/v1` as the contract. Work needed:

1. Document the read routes in OpenAPI (`domains`, `domains/summary`,
   `domains/{id}/stats|sources|timeline|dns`, `stats/*`, `reports`,
   `poll-status`), one path file per group like the existing ones. This is the
   cheapest change that makes the surface machine-discoverable, and layers B and
   C can be generated from it.
2. Add `GET /api/v1/domains/{id}/failing-sources` only if the owner confirms
   `sources` does not answer "failing sources with alignment detail". Verified:
   `DomainSource` (`src/types/reports/DomainSource.ts`) has only `sourceIp`,
   `count`, `countryCode`, `countryName`, `hostname` and `sender`, and the
   query selects ip, country, summed count and hostname
   (`src/services/reports/getDomainSources.ts:34-40`). There is no pass/fail
   split or alignment detail, so add `failedCount` and an alignment breakdown to
   that query rather than a new route.

Layer B, CLI. A single-file script under `scripts/` is not enough for a
published tool. The smallest option is documenting `curl` plus `jq` recipes in
`docs/` against the OpenAPI file. A real CLI waits for the key decision below.

Layer C, MCP. A stdio server that maps tool names to the Layer A routes and
reads `VEXA_URL` and `VEXA_API_KEY` from the environment. It holds no logic of
its own. Build it only after Layer A is documented, so each tool can be derived
from an operation id.

Credential, the actual coupling. Options:

- Option 1, keep the shared token. No schema change. Agents get write and AI
  permissions and cannot be revoked separately. Acceptable only for a single
  operator who already holds `SECRET_KEY`.
- Option 2, a second derived token with a read-only permission set: HKDF with a
  distinct info label (the mechanism of `deriveApiToken`), checked in
  `hasValidApiKey` and mapped to `['reports:read']`. No migration, no
  revocation except rotating `SECRET_KEY`, which also destroys stored
  credentials (ADR 0010 consequences), so rotation is a poor control. Cheap and
  delivers read-only scope.
- Option 3, stored hashed per-client keys with scope, label and revocation. This
  is t-b5583e84 and needs its ADR. It is the correct end state and the only one
  with attribution.

Recommendation: ship Layer A documentation now (no decision needed), and choose
Option 2 as an interim only if the owner wants agent access before the
per-client key ADR (not yet written; the last ADR is 0010); else go straight
to Option 3 and build B and C on top of it. Option 2 was rejected as the end
state because it cannot be revoked per client.

## Data model

No change for Layer A and Option 2. Option 3 needs a new `api_keys` table (id,
label, hashed secret, scope, created at, last used at, revoked at) and a
generated Drizzle migration; its design belongs to the per-user key ADR, not
this spec.

## Steps

1. Add OpenAPI path files under `src/services/api/openapi/` for the read routes
   listed in Current state, merge them in
   `src/services/api/buildOpenApiDocument.ts`.
2. Fix the stale comment in `test/apiRbacSmoke.test.ts:11-13`.
3. Verify what `getDomainSources` exposes; if the pass/fail and alignment split
   is absent, extend the query and its type in `src/types/reports/` and update
   the CSV mapper.
4. Owner decides the credential model (see below).
5. If Option 2: add a `deriveAgentToken` in `src/services/crypto/`, a branch in
   `src/services/credentials/hasValidApiKey.ts` returning the key kind, and a
   read-only permission list in `src/constants/auth/`; keep
   `requireAdminAccess` and `requireAdminAuth` in step. `hasValidApiKey`
   currently returns a boolean, so returning the kind is a signature change. If
   Option 3: write the ADR first.
6. Publish `docs/` recipes for `curl` and then the MCP server as a separate
   package or `scripts/` entry.

## Acceptance checks

- A test that builds the OpenAPI document and asserts every documented path has
  a matching `app/api/v1/**/route.ts` file and that each read route listed above
  is present.
- `test/apiAuthSmoke.test.ts` and `test/apiRbacSmoke.test.ts` stay green.
- If a read-only key is added: a new test that the key gets 200 on every `GET`
  route in Layer A and 403 on `PUT /api/v1/sources/reviews` and
  `POST /api/v1/issues/events`.
- `pnpm run check:ci` passes.
- Manual: `curl -H "x-api-key: $KEY" "$URL/api/v1/domains/summary"` returns the
  per-domain pass and fail data for a seeded instance.

## Risks and open questions

- The API token is rendered to administrators in settings
  (`src/services/settings/getSettingsForAdmin.ts:14`); a second token needs the
  same care.
- `stats/top-ips` has a fixed limit and `stats` routes are not domain-scoped
  filters for agents; documented limits must match.
- `getDomainsSummaryAll` returns per-domain `totalMessages`, `passedCount`,
  `failedCount` and `passRatePercent` (`src/types/reports/DomainSummary.ts`),
  not a failing-source count.
- Rate limiting: `rejectWhenRateLimited` is called only by
  `app/api/v1/domains/[domainId]/dns/spf-plan/route.ts`; none of the read
  routes above call it. Not verified: any limit applied elsewhere (proxy).
- Callers of `hasValidApiKey`: `requirePermission` and `getAllowedDomainIds`
  (`src/services/auth/domainAccess.ts:24`); Option 2 must update both.

Decision the owner must make: should agent access ride the shared `SECRET_KEY`
token (with a derived read-only token as an interim, Option 2), or wait for
per-client stored keys under the successor to ADR 0001 (Option 3)? Layers B and
C follow whichever is chosen.
