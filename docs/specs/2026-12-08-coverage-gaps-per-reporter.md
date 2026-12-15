# Report coverage gaps per reporting organisation

## Summary

The backlog item says per-organisation detection is still to do. Half of it is
already shipped: since 2026-10-19 the domain page has a "Coverage by receiver"
panel that flags a regular receiver that went quiet. What is still missing is
the proactive half: the daily check and the `reports.stopped` webhook look only
at the whole domain, so a domain that loses one large receiver while others keep
reporting produces no notification, and the dashboard action queue does not list
it. The recommended change reuses the existing per-receiver summary, runs it for
every domain in the daily cron, and announces each silence once through a new
webhook event, with a threshold that scales with the receiver's own reporting
rhythm so low-volume reporters do not page anyone. No schema change.

## Current state

Per domain (shipped 2026-09-30, commit `1884906`):

- `getLastReportDays` returns, per domain, `max(eventRollupDaily.day)` through a
  left join from `domains` (`src/services/gaps/getLastReportDays.ts:5-17`).
- `checkReportCoverage` keeps the domains whose last report day is exactly
  `REPORT_STALE_DAYS + 1` days old and dispatches `reports.stopped` with
  `domain`, `lastReportDate` and `silentDays`
  (`src/services/gaps/checkReportCoverage.ts:12-31`). The equality test is the
  dedup: with a once-a-day run, each silence is announced one time (`:8-10`).
- `runScheduledCoverageCheck` wraps it, logs `coverage.reports_stopped` and
  never throws (`src/services/gaps/runScheduledCoverageCheck.ts:5-14`). It is
  scheduled with `REPORT_COVERAGE_CRON = '41 9 * * *'`
  (`src/constants/gaps/reportCoverageCron.ts:2`,
  `src/services/job/startScheduler.ts:69`).
- `REPORT_STALE_DAYS = 3` (`src/constants/gaps/reportStaleDays.ts:6`).
- The "Last report" value on the list and detail pages comes from the same
  function (`src/services/reports/getDomainsSummaryAll.ts:51-67`,
  `app/(app)/domains/[domain]/loadLastReportDay.ts:7-8`), and the dashboard
  action queue applies the same rule with an extra volume floor
  (`src/utils/dashboard/silentDomainAction.ts:16-40`, covered at
  `test/buildActionQueue.test.ts:99-104`).
- The webhook event exists in the type, the OpenAPI enum and the README
  (`src/types/notifications/WebhookEvent.ts:9`,
  `src/services/api/openapi/webhookInputSchema.ts:21`, `README.md:244-247`,
  `README.md:549`).

Per organisation (already shipped, display only, commit `d183358`, 2026-10-19):

- `getReporterCoverage(domainName)` selects distinct
  `(rawReports.id, orgName, endDate)` for the domain through `normalizedEvents`,
  then calls `summarizeReporterCoverage`
  (`src/services/gaps/getReporterCoverage.ts:11-29`). It reads the domain's
  whole report history with no date bound.
- `summarizeReporterCoverage` groups report end dates by `orgName`, takes the
  latest, counts reports in the 30 days up to that latest one
  (`recentReportCount`), computes `daysSilent` and sets
  `silent = isReporterSilent(...)`
  (`src/utils/gaps/summarizeReporterCoverage.ts:6-37`).
- `isReporterSilent` is `recentReportCount >= REGULAR_REPORTER_MIN_REPORTS` (7)
  and `daysSilent > REPORT_STALE_DAYS`
  (`src/utils/gaps/isReporterSilent.ts:7-15`,
  `src/constants/gaps/regularReporterMinReports.ts:6`). The constant's comment
  already states the intent: a receiver sending a few reports a month goes quiet
  as a matter of course.
- It is rendered by `ReporterCoveragePanel`
  (`src/components/domains/ReporterCoveragePanel.tsx:7-41`) through
  `CoveragePanelLoader` on the reports tab
  (`app/(app)/domains/[domain]/CoveragePanelLoader.tsx:2,10`), and tested in
  `test/reporterCoverage.test.ts`.
- Nothing else calls `getReporterCoverage` or `isReporterSilent` (a search of
  `src` and `app` found only the loader and the summariser).

Gaps in what exists:

1. No notification and no dashboard queue item for a silent receiver.
2. The threshold is a flat three days. A receiver that sends a report every four
   days (7 or 8 reports in 30 days, which passes the regular test) is "silent"
   three days after every report. `test/reporterCoverage.test.ts` is one test
   and pins only the daily, sporadic and fresh receivers.
3. `rawReports.isDemo` rows are not excluded on this path: the column is
   documented at `src/lib/db/schema/raw-report.ts:13-19`, and a search of
   `src/services/gaps` and `src/utils/gaps` finds no `isDemo` filter, so demo
   receivers show in the panel.
4. The domain-level check keys on `eventRollupDaily.day` (data days), the
   receiver-level one on `rawReports.endDate` (report end time), so the two can
   disagree by a day on the same data.

## Design

1. Pure rule, adaptive threshold. Extend `ReporterCoverage` with
   `typicalGapDays` (median days between consecutive report ends within the
   30-day window). A receiver is silent when it is regular (existing test, 7 or
   more recent reports) and
   `daysSilent > max(REPORT_STALE_DAYS, ceil(2 * typicalGapDays))`. Daily
   reporters keep the three-day rule; a four-day rhythm gets nine days. This is
   the smallest change that removes the noise the backlog asks about and keeps
   the existing constants.
2. Bulk read. Add `getReporterSilences()` in `src/services/gaps/`, one query for
   all domains: distinct `(domainId, rawReportId)` joined to `rawReports`
   limited to reports ending in the last 60 days, grouped in code by domain and
   fed to `summarizeReporterCoverage`. Sixty days covers the 30-day regularity
   window plus a silence of up to 30 days.
3. Announce once. In `checkReportCoverage`, for each silent receiver whose
   `daysSilent` equals its own threshold plus one, dispatch one event. The
   existing equality-with-daily-cron trick gives once-only delivery without
   storing state. Skip receivers of a domain that is already domain-silent: the
   `reports.stopped` event covers it and a second event per receiver is noise.
4. New event, not a changed payload. Add `reports.reporter_stopped` rather than
   adding fields to `reports.stopped`. Existing subscribers filter on event name
   (`dispatchWebhookEvent.ts:18-25`), so a changed meaning of an existing event
   would reach endpoints that only expect a whole-domain silence. Payload:

   ```json
   {
     "domain": "example.com",
     "reporter": "receiver-a",
     "lastReportDate": "2026-12-01",
     "silentDays": 4,
     "typicalGapDays": 1,
     "reportsLast30Days": 28
   }
   ```

5. Surface in the dashboard queue later (separate task): the same pure rule can
   feed `silentDomainAction`'s sibling. Not required for this item.

Alternatives rejected:

- Reuse `reports.stopped` with an optional `reporter` field: breaks the contract
  above, rejected.
- A per-reporter table of last-seen state: needed only for exact dedup across
  missed cron runs. The equality rule is already used by the domain check and a
  missed run loses one alert, which is the existing behaviour; add state only if
  that proves a problem.
- Share-of-volume weighting (alert only when the receiver carries more than X
  percent of messages): attractive but needs message counts per receiver on this
  path; the cadence rule is sufficient and cheaper. Keep as a follow-up.

## Data model

No change. Everything derives from `raw_reports` (`org_name`, `end_date`) and
`normalized_events.raw_report_id`, which has an index
(`src/lib/db/schema/normalized-event.ts:48`). The 60-day bound limits the scan;
`raw_reports` has no index on `end_date`, so on a very large database confirm
the query plan before shipping (not verified).

## Steps

1. `src/utils/gaps/medianGapDays.ts` (one export) and extend
   `src/types/gaps/ReporterCoverage.ts` with `typicalGapDays`.
2. Change `src/utils/gaps/isReporterSilent.ts` to take the gap and use the
   adaptive threshold; update `summarizeReporterCoverage.ts`.
3. `src/constants/gaps/reporterStaleGapFactor.ts` (value 2) if a named constant
   is wanted; otherwise inline in `isReporterSilent`.
4. `src/services/gaps/getReporterSilences.ts` (bulk query, 60-day bound,
   non-demo rows).
5. Extend `src/services/gaps/checkReportCoverage.ts`: second loop over silent
   receivers, once-only equality, skip domain-silent domains.
6. Register the event: `src/types/notifications/WebhookEvent.ts`,
   `src/types/notifications/allWebhookEvents.ts`,
   `src/services/api/openapi/webhookInputSchema.ts`,
   `src/constants/settings/webhookEventDescriptions.ts`, and the README webhook
   list (`README.md:549`) and coverage bullet (`README.md:244-247`).
7. Close the backlog item with evidence, and add a `TODO_LOG.md` entry.

## Acceptance checks

- `test/reporterCoverage.test.ts`: add a four-day-cadence receiver (silent only
  after nine days), keep the existing test, add a receiver with exactly 7
  reports and one with 6.
- `test/reportGaps.test.ts`: seed a domain with two receivers, one of which
  stops; assert exactly one `reports.reporter_stopped` dispatch on day threshold
  plus one, none the next day, and none when the whole domain is silent (that
  case yields only `reports.stopped`).
- A test that the webhook enum, `allWebhookEvents` and the OpenAPI enum list the
  same events.
- `pnpm run check:ci` passes.
- Observable: the domain page panel and the webhook agree on which receivers are
  silent for the same seeded data.

## Risks and open questions

- Receiver names are free text in the XML; a receiver that changes its reported
  name looks like one silent and one new receiver. Not verified how often this
  happens.
- Two receivers that report under one organisation name are summed as one
  (grouping is by `orgName`, `summarizeReporterCoverage.ts:10-16`).
- Holiday or provider incidents silence a receiver for days; the median-based
  threshold does not model that.
- The panel's old fixed rule changes behaviour when step 2 lands: a receiver on
  a slow rhythm stops showing as silent. State that in the changelog.
