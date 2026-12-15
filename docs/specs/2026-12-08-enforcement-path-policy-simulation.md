# Guided path to enforcement and policy simulation

## Summary

The backlog item says the published policy (`p`, `sp`, `pct`) still has to be
read from the reports. That is out of date: it is already parsed, and a
five-step enforcement guide already uses it. What is missing is narrower: the
guide's hints are static text rather than advice that names the concrete next
step from where the domain is, and nothing simulates a `pct` rollout. The
recommended change is small and needs no schema change: one pure function that
turns (published policy, readiness) into a next-step recommendation, and a `pct`
simulation that scales the existing 30-day failing-message counts. The newer
tags (`np`, `t`/testing, `psd`) are handled only in the public checker, not in
this path; this spec leaves them out of the first change and says why.

## Current state

Readiness and simulation (shipped 2026-09-30, per the backlog note):

- `getEnforcementReadiness` builds a 30-day window of `normalizedEvents`,
  collects per-source totals, classifies senders and calls
  `computeEnforcementReadiness`
  (`src/services/enforcement/getEnforcementReadiness.ts:17-41`). The window is
  `ENFORCEMENT_WINDOW_DAYS = 30`
  (`src/constants/enforcement/enforcementWindowDays.ts:2`).
- Per source, "passing" means SPF aligned or DKIM aligned:
  `sum(case when spfAligned = 1 or dkimAligned = 1 then count else 0 end)`
  (`src/services/enforcement/getEnforcementSources.ts:17`).
- The simulation treats every failing message as one `p=quarantine` or
  `p=reject` would act on
  (`src/utils/enforcement/computeEnforcementReadiness.ts:11-45`) and splits
  failures into legitimate, forwarded and unknown (`FailingTrafficKind`).
- The verdict is `insufficient-data` below 100 messages or 7 report days,
  `fix-first` when legitimate failures exceed 0.5 percent of all mail, else
  `ready` (`src/utils/enforcement/enforcementVerdict.ts:5-20`,
  `src/constants/enforcement/enforcementThresholds.ts:10-16`).
- The result type carries `failingMessages`, `failingByKind`,
  `legitimateFailureRate`, `verdict` and `topFailingSources`
  (`src/types/enforcement/EnforcementReadiness.ts:10-22`).

Published policy (already read):

- `parsePolicyPublished` reads `p`, `sp`, `pct`, `adkim`, `aspf` out of the
  `<policy_published>` block of one report's XML
  (`src/utils/domains/parsePolicyPublished.ts:9-22`). `pct` is null when missing
  or not numeric (`:13-18`). The block is found with `indexOf` of the opening
  and closing tags (`:10-12`); when the closing tag is absent the block is empty
  and every field is null. `<p>` does not match inside `<sp>`, because
  `readXmlTag` matches whole element names
  (`src/utils/domains/readXmlTag.ts:4`).
- `getLatestDomainReports` picks the newest report per domain and slices 800
  characters of its stored XML starting at `<policy_published>`
  (`src/services/domains/getLatestDomainReports.ts:10-45`, the slice at `:29`).
- `getPublishedPolicies` maps that to `PublishedDmarcPolicy` with `reportedAt`
  and `reporter` (`src/services/domains/getPublishedPolicies.ts:10-24`,
  `src/types/domains/PublishedDmarcPolicy.ts:5-18`).
- It is not stored: the table has no policy column
  (`src/lib/db/schema/domain.ts:3-9`; the XML lives in `raw_reports`), and
  ingestion reads only the `domain` element of `policy_published`
  (`src/utils/dmarc/parseDmarcXml.ts:30-31`). It is recomputed per page load,
  and only from the single latest report, so it reflects one reporter's view and
  the DNS record may have changed since (the docstring says so,
  `getPublishedPolicies.ts:5-9`).
- Consumers: the domains list (`app/(app)/domains/page.tsx:8,24`), the domain
  page (`app/(app)/domains/[domain]/getDomainDetail.tsx:32,39`), `PolicyTile`
  (`src/components/domains/PolicyTile.tsx:11-32`) and `policySubtitle`
  (`src/utils/domains/policySubtitle.ts:4-11`).

The guide (partly the requested feature):

- `deriveEnforcementStages` marks five stages done, current or todo from the
  policy and verdict (`src/utils/domains/deriveEnforcementStages.ts:10-25`).
- `currentStageIndex` encodes the path: `fix-first` is stage 2; `reject` at
  `pct` null or >= 100 is finished (5), `reject` below 100 is stage 4;
  `quarantine` at full coverage is stage 4, below is 3; otherwise
  `insufficient-data` is 0 and anything else is 3
  (`src/utils/domains/currentStageIndex.ts:7-17`).
- Stage hints are fixed strings
  (`src/constants/domains/enforcementStageDefs.ts:8-32`), for example "Publish
  p=quarantine, optionally with pct= to start gradually."
- It is rendered by `DomainDetail`
  (`src/components/domains/DomainDetail.tsx:19-23`).
- The readiness tile states the loss in terms of a full `p=quarantine` or
  `p=reject` only (`src/components/enforcement/ReadinessTile.tsx:36-41`).
- `sp` is read but nothing in the guide uses it. The stage logic ignores `sp`
  entirely.
- Existing tests: `test/domainDetailUtils.test.ts` covers `parsePolicyPublished`
  (`:34-50`) and `deriveEnforcementStages` (`:52-84`, including `p=quarantine`
  at `pct` 25). `currentStageIndex` has no direct test; the enforcement tests
  are `test/computeEnforcementReadiness.test.ts` and
  `test/getEnforcementReadiness.test.ts`.

Newer tags:

- The public checker handles `t` (testing): when `t=y` it scores the record as
  `p=quarantine` if `p=reject`, else `p=none`
  (`src/services/public-check/getEffectivePublicDmarcRecord.ts:3-9`).
- It treats `np` as not scorable
  (`src/services/public-check/buildInheritedPublicDmarcCheck.ts:10-19`) and
  reads `psd` for the tree walk
  (`src/services/public-check/getPublicDmarcPsdFlag.ts:4`,
  `src/services/public-check/discoverInheritedPublicDmarc.ts:23-33`). It cites
  "RFC 9989" in user copy
  (`src/services/public-check/buildInheritedPublicDmarcCheck.ts:26`).
- `pct` in the public checker: `parsePublicDmarcPolicy` takes the `pct=` tag
  value from `deriveDmarcSummary` and defaults to 100 when absent
  (`src/services/public-check/parsePublicDmarcPolicy.ts:18-20`). How that value
  is scored is not verified.
- Whether aggregate-report `policy_published` carries `np`, `testing` or
  `discovery_method` in the new specification: to confirm against the RFC text.
  The parser here does not read them.

## Design

Smallest change that closes the item:

1. A pure `nextEnforcementStep(policy, readiness)` returning
   `{ key, headline, detail }`, in `src/utils/enforcement/`. Inputs are
   `PublishedDmarcPolicy | null` and `EnforcementReadiness`. It reuses
   `currentStageIndex` for the stage and composes advice from data already
   present:
   - no policy yet: "No report has quoted a policy; confirm `rua=` is published
     and reports arrive."
   - `fix-first`: name the count of legitimate failing sources and the top one
     from `topFailingSources`.
   - `ready` with `p=none`: recommend `p=quarantine; pct=` at the largest step
     whose simulated legitimate loss stays under threshold (see simulation).
   - `p=quarantine` with `pct < 100`: recommend the next `pct` step, or `reject`
     when `pct` is 100.
   - `sp` differs from `p`: add a note that subdomains are governed by `sp`.
2. A `pct` simulation as a pure function `simulatePct(readiness, pct)` returning
   `{ pct, quarantinedMessages, legitimateMessagesAffected }` where each is the
   corresponding failing count times `pct / 100`. The receiver applies the
   policy to that share of failing mail, so a linear scale is the expected
   value, not a guarantee: receivers sample, and the exact sampling method is to
   confirm against the RFC text. Offer fixed steps `[10, 25, 50, 100]` in a
   constant.
3. Show both in the existing `ReadinessTile` or a short block under
   `EnforcementStageTrack`; no new page.

Alternatives rejected:

- Storing the published policy per domain in a column: the policy is already
  derived in one query from data on disk, and a stored copy would go stale
  differently (written at ingest from one reporter, overwritten by whichever
  report arrives last). Revisit only if the domains list gets slow.
- Reading the live DNS record for the advice: available on the DNS tab and the
  diagnostics page already (`getPublishedPolicies` docstring), but it adds a
  network call to a server-rendered decision page. Surface a "policy in DNS
  differs from the last report" hint later.
- Handling `np`, `t` and `psd` now: the guide's inputs come from report XML, and
  the parser does not read these tags, so supporting them is a parser change
  plus a decision on semantics that needs the RFC text. Keep out of scope; track
  as an open question.

## Data model

No change. The policy is parsed from `raw_reports.raw_xml` on read, and the
simulation derives from `normalized_events` already queried. A new column or
table would only duplicate that.

## Steps

1. `src/utils/enforcement/simulatePct.ts` and
   `src/constants/enforcement/pctSteps.ts` (one export each); type
   `src/types/enforcement/PctSimulation.ts`; export through the existing
   `index.ts` files.
2. `src/utils/enforcement/nextEnforcementStep.ts` and type
   `src/types/enforcement/NextEnforcementStep.ts`, reusing
   `src/utils/domains/currentStageIndex.ts`. Check the import direction:
   `enforcement` utilities importing from `domains` utilities may create a cycle
   (the reverse import already exists in
   `src/utils/domains/toDomainSourceRow.ts:3`); if so, move `currentStageIndex`
   or pass the stage index in as an argument.
3. Render in `src/components/domains/DomainDecisionRow.tsx` or
   `src/components/enforcement/ReadinessTile.tsx`, passing `data.policy`
   (already on `DomainDetailData`, `getDomainDetail.tsx:39`).
4. Extend `test/domainDetailUtils.test.ts` with the new stage cases.
5. Add a `TODO_LOG.md` entry and close the backlog item with `tadu close`.

## Acceptance checks

- New tests, in `test/`: `simulatePct.test.ts` (0, 10, 100 percent, zero failing
  messages), `nextEnforcementStep.test.ts` (one case per branch listed in
  Design), `currentStageIndex.test.ts` (table of all policy, pct and verdict
  combinations in `currentStageIndex.ts:12-16`) and a non-numeric `pct` case
  added to the `parsePolicyPublished` block of `test/domainDetailUtils.test.ts`.
- `pnpm run check:ci` passes.
- Observable: on a seeded domain with `p=none` and a ready verdict the domain
  page names a `pct` step and the messages it would affect; at
  `p=quarantine; pct=25` it names the next step.

## Risks and open questions

- The policy shown is the latest report's, from one reporter; reporters can
  disagree during a DNS change. State the reporter and date in the advice
  (already on `PublishedDmarcPolicy`).
- Linear scaling by `pct` is an estimate; label it as such.
- The 800-character slice (`getLatestDomainReports.ts:29`) can cut off the
  closing `</policy_published>` tag of a block with many tags; then
  `parsePolicyPublished` returns all nulls silently (`:10-12`). Not verified
  against real report sizes.
- Whether to account for `t=y` (testing) in the verdict and stage logic, and for
  `np`, is open and depends on the RFC text: to confirm against the RFC text.
