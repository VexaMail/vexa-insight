# One DMARC compliance metric: reconciling "Compliance" and "pass rate"

## Summary

The dashboard once showed "Compliance" and "Global pass rate" with different
numbers (and the dashboard and `/ips` showed different message counts). The
trace shows that, on real ingested data, every surface already computes the
same quantity (messages with an aligned SPF or aligned DKIM result, divided by
all messages) and that the remaining differences are of three kinds: a
labelling difference (the same metric under four names, on `main`), a window
difference (day buckets against timestamps when an explicit end date is
chosen), and a data difference that only the demo seeder produces: it writes
the rollup with the unaligned result while `/ips` reads the aligned columns.
The rejected candidate branch changed labels only and so could not make the
demo numbers agree. The recommended fix is to define the metric once, fix the
seeder so its rollup uses the same definition as ingest, name the metric the
same way everywhere, and pin the equality with a test that compares the
dashboard rollup path and the `/ips` path on one dataset.

## Current state

Where each number comes from.

Dashboard tile ("Overall compliance" on `main`):

- `complianceTile` uses `dmarcPassRate(kpis.passCurrent)`, label
  `'Overall compliance'`, hint "`N of M pass DMARC`"
  (`src/utils/dashboard/complianceTile.ts:17-26`). `dmarcPassRate` is
  `passed / total * 100`, null when `total <= 0`
  (`src/utils/dashboard/dmarcPassRate.ts:9-12`).
- `passCurrent` sums per-domain current-period totals
  (`src/utils/dashboard/buildTriageKpis.ts:18`) that come from
  `queryDomainPeriodTotals`: `sum(totalCount)` and `sum(passedCount)` from
  `event_rollup_daily`, days `>= window.current.fromDay` and
  `<= window.current.toDay`, over every visible domain
  (`src/services/dashboard/queryDomainPeriodTotals.ts:10-39`).
- The window is whole UTC days: "last 30 days" is today plus the 29 before it
  (`src/utils/dashboard/resolveTriageWindow.ts:6-29`, `unixDay` at
  `src/utils/dashboard/unixDay.ts:4-6`).

Dashboard trend panel ("Global DMARC pass rate trend"):

- `getTriageOverview` builds the trend from `queryDailyPassTotals`, the same
  rollup table grouped by day, over `trendWindow`, which is a different window
  when `trendDays` is given
  (`src/services/dashboard/getTriageOverview.ts:31-33,36,50`; `src/services/dashboard/queryDailyPassTotals.ts:7-28`). The panel title
  is `"Global DMARC pass rate trend"`
  (`src/components/dashboard/PassRateTrendPanel.tsx:22`). Its figures can
  therefore differ from the tile whenever the trend range differs from the
  tile range, by design.

What the rollup counts as passed:

- At ingest, `passedCount` adds an event's count when
  `ev.spfResult === 'pass' || ev.dkimResult === 'pass'`
  (`src/utils/reports/computeDailyRollupDeltas.ts:12-26`). The rebuild script
  uses the same rule in SQL
  (`src/services/reports/rebuildEventRollup.ts:23-29`, rule at `:26`). The
  table documents
  the rule (`src/lib/db/schema/event-rollup-daily.ts:15-16`).
- `spfResult` and `dkimResult` are the policy-evaluated values from the
  report (`src/utils/dmarc/readPolicyEvaluated.ts:13-14`), and the aligned
  flags are derived from them: `spfAligned: spfResult === 'pass'`,
  `dkimAligned: dkimResult === 'pass'`
  (`src/utils/dmarc/recordToEvent.ts:33-34`). So on ingested data "result
  pass" and "aligned" are the same fact.

`/ips` ("DMARC pass" on `main`):

- `IpsSummaryKpis` computes `computeRate(kpis.dmarcPassMessages,
  kpis.totalMessages)` (`src/components/ips/IpsSummaryKpis.tsx:12`).
  `computeIpsKpis` sums per-source `totalMessages` and `dmarcPassCount`
  (`src/utils/ips/computeIpsKpis.ts:4-20`).
- `dmarcPassCount` is `sum(count)` where `spfAligned = 1 or dkimAligned = 1`,
  commented as RFC 7489 section 4.2
  (`src/services/reports/ipDetailSelection.ts:46-50`; the same expression is in
  `src/services/reports/reportAlignmentSelection.ts:13-15`).
- The rows come from `getIpSources` (`src/services/reports/getIpSources.ts:15-37`)
  filtered by `ipsSummaryFilter`: `reportEndDate >= fromTs` and, only when an
  end date is given, `reportEndDate <= toTs`
  (`src/services/reports/ipsSummaryFilter.ts:7-22`). `fromTs` is the explicit
  `from` date or the start of the `days` window; `days === 9999` is no bound
  (`src/utils/dates/ipRangeFromTimestamp.ts:8-17`;
  `src/utils/dates/buildIpDateRange.ts:8-23`).

`/domains` and domain page:

- Both read the rollup. `getDomainSummary` returns `sum(totalCount)`,
  `sum(passedCount)` and `passRatePercent`
  (`src/services/reports/getDomainSummary.ts:34-51`); `buildDomainsKpis` sums
  `passedCount` and `totalMessages` over rows
  (`src/utils/domains/buildDomainsKpis.ts:16-17`); `DomainsKpiStrip` labels it
  "Compliance" with hint "All reports" on `main` (label per the branch diff
  below). The domains list covers all time while the dashboard covers the
  selected window.
- `GET /api/v1/domains/{id}/stats` returns the same figure as `passRatePercent`
  (`app/api/v1/domains/[domainId]/stats/route.ts:27-34`).

Why the numbers disagreed, by cause:

1. Naming. On `main` the same ratio is called "Overall compliance" (dashboard
   tile), "Global DMARC pass rate trend" (panel), "DMARC pass" (`/ips`) and
   "Compliance" (`/domains`). Verified from the files cited above and from the
   branch diff below, which shows the old labels.
2. Scope. `/domains` is all time, the dashboard the picked window, `/ips` the
   picked range; the hints name the scope (per the backlog note, 2026-10-19).
3. End-date semantics. With an explicit `to` date the dashboard includes the
   whole UTC day of `to` (`resolveTriageWindow.ts:13`, `toDay` is a day
   bucket), while `/ips` includes reports whose end time is at or before
   `toTs`, where `toTs` is the Unix time of `toDate`
   (`buildIpDateRange.ts:20`). If `toDate` is midnight, `/ips` drops that
   day's reports. Verified: `parseDateRangeParams` builds `toDate` with
   `new Date(searchParams['to'])` (`src/lib/formatters/dateRange.ts:15-18`), the
   date filter writes `to` as `yyyy-MM-dd`
   (`src/utils/filters/buildCustomRangeParams.ts:17`), and a date-only ISO
   string parses as UTC midnight (JavaScript language rule, not stated in the
   repository). So `/ips` drops every report of the chosen end day that ends
   after 00:00 UTC, while the dashboard (`unixDay(input.to)`) counts that whole
   day. Both pages call the same parser
   (`app/(app)/TriageOverviewScreen.tsx:21`, `app/(app)/ips/page.tsx:36`).
4. Demo data. The demo seeder writes each event with `spfAligned` and
   `dkimAligned` drawn from the same random pass flags (aligned requires pass,
   pass does not require aligned) while `spfResult`/`dkimResult` record the
   pass flags
   (`src/services/seed/insertDemoEvent.ts:15-16,31-36`), but reports the
   event as passed when `spfPass || dkimPass`, i.e. unaligned results
   (`insertDemoEvent.ts:43`), and `seedDemoDay` feeds that to the rollup
   (`src/services/seed/seedDemoDay.ts:31,35`,
   `src/services/seed/upsertDemoRollup.ts:10-32`). The rollup then counts
   unaligned passes as passed while `/ips` counts only aligned ones. Real
   ingestion cannot produce this split because aligned is derived from the
   result (`recordToEvent.ts:33-34`). This is the numerator difference the
   backlog note saw on demo data.

The rejected candidate:

- Branch `bot/68d54276-dashboard-shows-compliance-96-8-`, one commit
  (`cf35614`, "name one DMARC compliance metric across dashboard, sources and
  domains"). `git diff main...<branch> --stat` shows 7 files: `docs/ui-brief.md`,
  `PassRateTrendPanel.tsx`, `DomainsKpiStrip.tsx`, `IpsSummaryKpis.tsx` and
  `complianceTile.ts` (a label change each), plus `TODO.md` and `TODO_LOG.md`.
  The branch renames the trend panel title to "DMARC compliance trend" and the
  other three labels to "DMARC compliance".
- It defines "DMARC compliance" in `docs/ui-brief.md` as aligned-SPF-or-DKIM
  messages over all messages and states that "Pass rate" is the same figure.
  It touches no query, so it cannot fix cause 4 (and does not address cause 3).
  That matches the triage note ("numerators still differ on demo data").

Existing tests: `test/eventRollup.test.ts` checks the rollup against ingested
events and a rebuild (`:30`). Nothing compares the dashboard path to the `/ips`
path.

## Design

Smallest change that fully solves it:

1. Definition (write in `docs/ui-brief.md`, take the wording from the
   rejected branch, which is correct as prose):
   - Metric: DMARC compliance.
   - Numerator: messages (sum of `count`) whose DMARC evaluation passed, that is
     aligned SPF or aligned DKIM; equivalently the report's
     policy-evaluated `spf` or `dkim` equal to `pass`.
   - Denominator: all messages in the reports in scope.
   - Window: reports whose end time falls in the window. Dashboard and
     rollup-backed pages bucket by UTC day of `reportEndDate`; `/ips` filters by
     `reportEndDate` timestamps. They agree for whole-day windows.
   - Filters: the caller's allowed domains only.
   - Not the same as authentication pass rates (raw SPF or DKIM pass,
     unaligned), which `/ips` shows per source separately
     (`ipDetailSelection.ts` `spfAuthPassCount`, `dkimAuthPassCount`).
2. Fix cause 4 at the source: in `insertDemoEvent`, derive `passed` from
   `dmarcPass` (`spfAligned || dkimAligned`), the value already computed at
   `insertDemoEvent.ts:20`, instead of `spfPass || dkimPass`. A second option, making
   the seeder set `spfResult` from the aligned flag, keeps `passed` as is; the
   first is a one-line change and matches the comment already in the file.
3. Fix cause 3 (confirmed above): make `buildIpDateRange` extend `toTs` to the
   end of the selected UTC day, so both paths include the same reports.
4. Naming: adopt the branch's labels (dashboard tile, trend panel, `/ips`,
   `/domains`) on a new branch from `main`, since the branch forks from
   `ef2faf9` (2026-11-06), a month behind; do not merge it as is.
5. Keep the trend panel's independent range, but name its range in the
   description (it already does via `trendLabel`).

Alternatives considered:

- Switch the rollup to count aligned results: unnecessary, since for ingested
  data both are the same fact, and it would require rebuilding the rollup
  everywhere.
- Switch `/ips` to read the rollup: loses per-source figures the page needs.
- Keep two metrics ("compliance" and "pass rate") with distinct definitions:
  rejected; no surface needs a second definition.

## Data model

No change. No column, table or migration is needed. Existing demo databases keep
their old rollups; reseeding (or `scripts/backfill-rollup.ts`, which uses the
`spf_result`/`dkim_result` rule at `rebuildEventRollup.ts:26`) is not
sufficient on its own for demo data, because that rule would again count
unaligned passes. Reseed after the seeder fix.

## Steps

1. Edit `src/services/seed/insertDemoEvent.ts` so the returned `passed` is
   `dmarcPass`.
2. Cause 3 is confirmed (see Current state): change
   `src/utils/dates/buildIpDateRange.ts` so `toTs` is the end of the UTC day
   (`:20`).
3. Apply the label changes from `cf35614` onto `main` (four source files) and the
   metric definition in `docs/ui-brief.md`.
4. Add the reconciliation test (below).
5. Run the checks and record the result in `TODO_LOG.md`; close the backlog item.

## Acceptance checks

- New test `test/complianceReconciliation.test.ts`: seed events with the demo
  seeder (and a second case with events built by `recordToEvent`), over one
  window of whole UTC days; assert
  `dmarcPassRate(passCurrent)` from the dashboard path equals
  `computeRate(dmarcPassMessages, totalMessages)` from `getIpSources` +
  `computeIpsKpis`, and that both equal `getDomainSummary` summed over domains.
  Include a case with an explicit end date.
- A unit test that `insertDemoEvent` returns `passed` equal to
  `spfAligned || dkimAligned` for a seeded random source.
- `pnpm run check:ci` passes.
- Observable on a freshly seeded demo database: the dashboard tile, `/ips` tile
  and `/domains` tile (all-time window) show the same percentage and message
  counts for the same window, and carry the label "DMARC compliance".

## Risks and open questions

- The 83 percent versus 96.8 percent figures in the backlog note were produced
  on an earlier build and database; they were not reproduced here (no database
  was run). On `main` the two names map to the `/domains` KPI tile "Compliance"
  (`src/components/domains/DomainsKpiStrip.tsx:35`) and the dashboard panel
  "Global DMARC pass rate trend" (`PassRateTrendPanel.tsx:22`); the dashboard
  tile itself is now "Overall compliance". Which surfaces carried those exact
  labels when the note was written is not verified (no commit in history
  changes the label strings).
- Existing demo databases stay inconsistent until reseeded.
- Real data with reports that the receiver evaluated by a local policy override
  keep the receiver's `pass` for both metrics; override reasons are stored
  separately (`normalized_event_policy_overrides`) and are not part of either
  numerator.
