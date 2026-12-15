# Tell a DNS timeout apart from a missing record

## Summary

The diagnostics resolvers catch every error and return an empty list, so a
timeout, a SERVFAIL or a refused query reads exactly like a record that does not
exist. The scored result of that run is then stored as the domain's latest DNS
check and is only re-run after a day, and the DNS history job records the same
false "record removed" as a change and fires a webhook for it. The fix has three
parts: classify lookup errors (a missing name or record is an answer; anything
else is a failure), carry the failed hostnames in the `DnsDiagnostics` result,
and refuse to store or announce a run that had any failure, keeping the previous
stored run instead. The change is confined to `src/services/diagnostics`,
`src/services/dns-history` and one UI condition.

## Current state

Resolvers, all of which swallow errors:

- `src/services/diagnostics/resolveTxtSafe.ts:5-11` wraps `dns.resolveTxt` in
  `withTimeout(..., DNS_TIMEOUT_MS)` and returns `[]` from a bare `catch`.
  `DNS_TIMEOUT_MS` is 5000 (`dnsTimeoutMs.ts:1`).
  `src/services/diagnostics/withTimeout.ts:1-13` rejects with
  `new Error('DNS timeout')`, which carries no `code`; it does not abort the
  underlying lookup or clear its timer.
- `resolveMxSafe.ts:8-12`, `resolveARecords.ts:11-15` and
  `resolveNsRecords.ts:11-15` have the same bare `catch` returning `[]`.
- A precedent for classifying errors exists elsewhere:
  `src/services/public-check/publicDnsFailure.ts:1-10` returns `[]` for
  `ENODATA` and `ENOTFOUND` and `null` for anything else, and
  `src/services/ip-network/checkForwardConfirmedRdns.ts:13-16` maps the same two
  codes to `no_ptr` and the rest to `error`.

Callers of `resolveTxtSafe` (found with `git grep`):

- `getDomainDnsRecords.ts:32-33` (apex TXT for SPF, `_dmarc.` TXT).
- `probeDkim.ts:24` (one lookup per selector; `knownSelectors.ts` lists 28
  entries, plus selectors seen in reports) and
  `resolveWildcardDkimRevocation.ts:8` (a nonce selector).
- `resolveBimi.ts:8`, `resolveMtaSts.ts:14`, `resolveTlsRpt.ts:8`. Each wraps
  its work in `withDiagnosticsCache(..., 5 * 60 * 1000, loader)` with the
  default `shouldCache` (always true), so an empty result caused by a timeout is
  remembered for 5 minutes (`withDiagnosticsCache.ts:24-30`).
- `buildSpfTreeNode.ts:29`: a TXT failure becomes a `'missing'` leaf (`:30-32`);
  `resolveSpfTree.ts:8-10` caches the tree for 5 minutes.
- `resolveARecords` and `resolveNsRecords` already pass
  `(records) => records.length > 0` as `shouldCache` (`resolveARecords.ts:17`,
  `resolveNsRecords.ts:17`) with the comment in `withDiagnosticsCache.ts:29` "A
  failed lookup is not remembered", so the intent exists for two of the
  resolvers but is based on emptiness, not on failure (a genuinely empty answer
  is retried too).

How a run is aggregated, scored and stored:

- `getDomainDnsRecords.ts:20-42` runs ten lookups in `Promise.all` and returns
  `DnsDiagnostics` (`src/types/diagnostics/DnsDiagnostics.ts:11-32`), which has
  no field for failed lookups.
- Missing SPF/DMARC/DKIM then score as absent: `computeDomainScore.ts` sums
  `scoreSpf`, `scoreDkim`, `scoreDmarc` and the bonus checks. This is how a
  domain under resolver load drops from 40 to 3 (backlog note, 2026-10-19; the
  figures were not reproduced here).
- `buildDiagnosticsOverviewCheck.ts:12-23` sets
  `resolved: input.dns.nsRecords.length > 0`, so a timed-out NS lookup also
  marks the domain "unresolved".
- `runDiagnosticsOverviewCheck.ts:8-18` always calls
  `storeDiagnosticsOverviewCheck` (`:16`).
  `storeDiagnosticsOverviewCheck.ts:16-19` upserts one row per domain into
  `domain_diagnostics` (`src/lib/db/schema/domain-diagnostics.ts:10-21`:
  `checked_at`, `resolved`, `grade`, `percentage`, `protocols`).
- Three writers reach that store:
  - the daily cron `runScheduledDiagnosticsCheck.ts:10-31`, registered at
    `src/services/job/startScheduler.ts:78` with
    `DIAGNOSTICS_CHECK_CRON = '41 5 * * *'`
    (`src/constants/diagnostics/diagnosticsCheckCron.ts:2`);
  - the stale refresh: `refreshDiagnosticsOverview.ts:12-29` (concurrency 6,
    `diagnosticsOverviewConcurrency.ts:6`), called from
    `app/api/v1/diagnostics/overview/refresh/route.ts:34`, driven by
    `src/hooks/diagnostics/useDiagnosticsOverviewRows.ts:28-34`, which queues
    rows older than `diagnosticsOverviewMaxAgeMs` = 24 h
    (`diagnosticsOverviewMaxAgeMs.ts:6`) using
    `src/utils/diagnostics/staleDiagnosticsDomainIds.ts:8-19` (never-checked
    rows first, then oldest);
  - the live domain page, `loadDomainDiagnostics.ts:36-39`, which stores the run
    it just rendered.
- The index sorts by stored `percentage`, lowest first
  (`loadDiagnosticsOverview.ts:14-20`), so a bad stored run both shows a wrong
  score and ranks the domain near the top. A run whose NS lookup timed out is
  stored with `resolved: false`, which ranks at 101, after every resolved
  domain, instead.
- The browser does not need to be stale for the damage to last: the stored run
  is used until it is 24 h old.
- DNS history has the same flaw, and it is the more harmful one:
  - `src/services/dns-history/recordDnsSnapshot.ts:21-23` flattens a fresh
    `getDomainDnsRecords` run and diffs it against the last stored values.
  - `src/utils/dns-history/flattenTrackedDnsRecords.ts:9-28` maps an empty
    lookup to `null` (SPF, DMARC, MX, MTA-STS, TLS-RPT, BIMI) and lists only
    DKIM selectors that answered, so a timeout is indistinguishable from an
    absent record at this point.
  - `src/utils/dns-history/diffTrackedDnsRecords.ts:8-25` reports a record
    present before and now null as a change (comment at `:3-7`: "removed").
  - `recordDnsSnapshot.ts:30-40` inserts the change and `:41-49` calls
    `fireAndForgetDispatch('dns.record_changed', ...)` for each change that had
    a previous value; the next good run records the re-appearance as another
    change and another webhook.
  - Callers: `app/api/v1/domains/[domainId]/dns/check/route.ts:37` (manual) and
    `src/services/dns-history/runScheduledDnsSnapshot.ts:16` (scheduled).
- The live view hints at the problem without handling it:
  `src/components/diagnostics/UnresolvedDomainNotice.tsx:4-22` says a missing
  record "may simply not have answered", shown by `DiagnosticsView.tsx:23-25`
  only when `dns.nsRecords.length === 0`.
- Other consumers of the same run:
  `src/services/ai/use-cases/buildDiagnosticsAnalysisInput.ts:30` (through
  `src/services/diagnostics/getMonitoredDomainDnsRecords.ts:6-12`),
  `app/api/v1/domains/[domainId]/dns/route.ts:31` and
  `app/(app)/domains/[domain]/DnsTabLoader.tsx`.
- Tests: `test/getDomainDnsRecords.test.ts` mocks `node:dns/promises` through
  `test/mockResolveTxt.ts` and `test/mockResolveMx.ts` (both `vi.fn()`);
  `test/recordDnsSnapshot.test.ts:1-30` mocks `getDomainDnsRecords` with
  `makeDnsDiagnostics` from `test/setup/makeDnsDiagnostics.ts` (its literal
  includes `nsRecords: []` at line 38). The `getDomainDnsRecords.test.ts` mock
  (`:8-13`) defines only `resolveTxt` and `resolveMx`, so `dns.resolve4` and
  `dns.resolveNs` are undefined there; reading the code, the call throws a
  `TypeError` inside the resolver's `try` and the bare `catch` returns `[]` (not
  run). Under this design that `TypeError` is not a missing-record code, so
  those two lookups would be counted as failures in that test file: add
  `resolve4` and `resolveNs` to the mock, or assert on `lookupFailures` only in
  a new test file with a full mock.

## Design

Smallest complete change: classify, report, and refuse to persist a partial run.

1. New `src/utils/diagnostics/isDnsMissingError.ts`: true for an error whose
   `code` is `ENODATA` or `ENOTFOUND` (the two codes the codebase already treats
   as "the name or record is not there"). Everything else, including the
   code-less `Error('DNS timeout')`, `ETIMEOUT`, `ESERVFAIL`, `ECONNREFUSED` and
   `EREFUSED`, is a failure. This reuses the convention of
   `publicDnsFailure.ts`; do not import from `public-check`, which is a
   different feature area.
2. New type `src/types/diagnostics/DnsLookupReport.ts`:
   `{ readonly failed: string[] }` (hostnames whose lookup failed).
3. The four resolvers (`resolveTxtSafe`, `resolveMxSafe`, `resolveARecords`,
   `resolveNsRecords`) take an optional last parameter
   `report?: DnsLookupReport`. In the `catch`, they push the hostname when
   `!isDnsMissingError(error)` and still return `[]`, so every caller keeps
   working unchanged. This was chosen over throwing because the ten lookups run
   in one `Promise.all` and one rejection would discard the nine good answers
   that the live page still shows.
4. `getDomainDnsRecords` creates one report, passes it to all resolvers
   (`probeDkim`, `resolveBimi`, `resolveMtaSts`, `resolveTlsRpt`,
   `resolveWildcardDkimRevocation`, `resolveSpfTree` and `buildSpfTreeNode` via
   `SpfTreeBuildState`) and returns it as a new required field
   `lookupFailures: readonly string[]` (deduplicated) on `DnsDiagnostics`.
5. The cached resolvers (`resolveBimi`, `resolveMtaSts`, `resolveTlsRpt`,
   `resolveSpfTree`) pass `shouldCache: () => report.failed.length === 0`, so a
   timeout is not remembered for 5 minutes. A parallel failure elsewhere only
   skips caching, which is harmless. `resolveARecords` and `resolveNsRecords`
   keep their `records.length > 0` predicate and may also add the failure check.
6. Skip persistence when `lookupFailures.length > 0`:
   - `runDiagnosticsOverviewCheck`: do not call `storeDiagnosticsOverviewCheck`.
     Return the previous stored check when one exists (read it through the same
     query used by
     `listDiagnosticsOverviewRows`/`diagnosticsOverviewCheckFromRow`), otherwise
     return the partial check unstored. The index therefore keeps showing the
     previous score; the row's old `checked_at` keeps it in the stale queue, so
     the next visit or the next cron run retries.
   - `loadDomainDiagnostics`: same guard around its
     `storeDiagnosticsOverviewCheck` call (`:36-39`), while the live page still
     renders the partial data.
   - `recordDnsSnapshot`: when `lookupFailures` is non-empty return `[]` before
     diffing, so no snapshot row and no `dns.record_changed` webhook is produced
     from a failed lookup. Log `dns_history.snapshot_incomplete` with the domain
     and failure count, in the style of `runScheduledDnsSnapshot.ts`.
7. UI: show `UnresolvedDomainNotice` when `nsRecords.length === 0` or
   `lookupFailures.length > 0`, with copy that names the failed hostnames count.
   Optional but cheap; without it the live page still shows false "missing" with
   no hint outside the NS case.

Alternatives rejected:

- Make the resolvers throw: breaks the all-or-nothing `Promise.all`, as above.
- A tri-state return value `{ status: 'ok' | 'missing' | 'failed', records }`
  from each resolver: more explicit, but it changes every caller and the SPF
  tree; the report object gives the same information with fewer edits.
- AsyncLocalStorage collector: avoids parameter threading but hides the data
  flow, and the cache `shouldCache` check cannot see it cleanly.
- Retry inside the resolver: reduces false failures but not their consequence;
  it can be added later, and under load it lengthens a run by the timeout again.
- Store failed runs with a flag: the index would need new columns and UI for a
  state that is better represented by "keep the last good run".
- Raise `DNS_TIMEOUT_MS`: treats the symptom and slows every page.

## Data model

No change. `domain_diagnostics` keeps its columns; a failed run simply does not
write. `dns_snapshots` is untouched. `DnsDiagnostics` is an in-memory result
type (not persisted whole, since the overview stores a reduced
`DiagnosticsOverviewCheck`), so the new field needs no migration. A migration
would only be needed if the team later wants a "last attempted" timestamp on the
index; that is an open question below, not part of this fix.

## Steps

1. Add `isDnsMissingError.ts` (utils) and `DnsLookupReport.ts` (types), and
   export them from the existing `index.ts` barrels of those folders.
2. Thread the optional `report` parameter through the four resolvers and the
   cached resolvers; add `report` to `SpfTreeBuildState` and use it in
   `buildSpfTreeNode.ts:29`.
3. Add `lookupFailures` to `DnsDiagnostics`, populate it in
   `getDomainDnsRecords.ts`, and add the field to
   `test/setup/makeDnsDiagnostics.ts` (`[]`) so the type-check passes.
4. Guard persistence in `runDiagnosticsOverviewCheck.ts`,
   `loadDomainDiagnostics.ts` and `recordDnsSnapshot.ts` as in design point 6.
   If reading the previous check needs a new query, add it as its own file (for
   example `getStoredDiagnosticsOverviewCheck.ts`) rather than growing an
   existing one.
5. Update `DiagnosticsView.tsx:23` and the notice copy.
6. Add the tests below, then run `pnpm run check:ci`.
7. Close the backlog task with evidence; update the existing diagnostics
   load-time backlog entry only if it overlaps (not checked).

## Acceptance checks

New tests (names are proposals):

- `test/isDnsMissingError.test.ts`: `ENODATA` and `ENOTFOUND` are missing;
  `ETIMEOUT`, `ESERVFAIL`, a plain `Error('DNS timeout')` and a non-object are
  failures.
- `test/getDomainDnsRecords.test.ts` (or a new
  `test/dnsLookupFailures.test.ts`): with `mockResolveTxt` rejecting
  `{ code: 'ETIMEOUT' }` for the apex name, `lookupFailures` contains it; with
  `{ code: 'ENODATA' }` it is empty and `spf` is `null`.
- `test/diagnosticsOverviewStore.test.ts` style: `runDiagnosticsOverviewCheck`
  with a run that has failures leaves the stored row and `checked_at` unchanged,
  and returns the previous check; with a clean run it upserts.
- `test/recordDnsSnapshot.test.ts`: with `lookupFailures: ['example.com']` and a
  previously stored SPF, no `dns_snapshots` row is inserted and `dispatch` is
  not called.
- A cache test: after a failed `resolveBimi`, a second call performs a new
  lookup (no 5-minute memory).

Commands and observable behaviour:

- `pnpm run check:ci` passes.
- With a resolver forced to time out (test double, not a live domain), the
  diagnostics index keeps the previous score and grade, and the cron log shows
  the new incomplete-run message.
- Review check: every `catch` in the four resolvers calls `isDnsMissingError`
  before returning `[]`.

## Risks and open questions

- Under sustained resolver trouble the previous run is kept indefinitely; the
  row keeps its old date. Decide whether the index should show "last checked"
  prominently, or whether a `last_attempt_at` column is wanted (that would need
  a migration under `docs/MIGRATIONS.md`).
- A domain that has never been checked and always fails shows no score and is
  re-queued on every visit (never-checked rows sort first in
  `staleDiagnosticsDomainIds.ts:17`). The batch size and concurrency
  (`diagnosticsOverviewBatchSize` 12, concurrency 6) bound the load, but a
  per-session retry limit may be wanted.
- `probeDkim` looks up 28 guessed selectors plus reported ones. Counting every
  failed guess as an incomplete run may block storage too often under load; the
  alternative is to count failures only for reported selectors, the wildcard
  probe and the other protocols. This spec recommends counting all and
  revisiting if it proves too strict.
- A failed lookup on a name that legitimately returns `SERVFAIL` for a broken
  zone (a real misconfiguration) would be reported as a lookup failure and never
  stored. Treat repeated failure of the same hostname across runs as a possible
  follow-up finding rather than silently ignoring it.
- `withTimeout` leaves the lookup running and its timer pending; not in scope,
  but it adds load during the very condition being fixed.
- Which of the three candidate branches (`bot/626e3ea8-...`, `bot/d42b7827-...`,
  `bot/f4d82a7f-...`) overlap with this area was not inspected; the backlog note
  names none.
