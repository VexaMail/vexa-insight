# Private DMARC diagnostics: align the tag interpretation with the public checker

## Summary

The app's authenticated diagnostics (record validation, policy reading and the
DMARC score) still follow the older tag set: a record that carries `t`, `np` or
`psd` is reported as "does not parse" and scores 5 of 50, `p=` is read by a
substring match that can pick up `sp=`, `pct` still costs points, and there is
no policy discovery above `_dmarc.<domain>`. The public checker was updated
earlier and already handles the testing flag `t`, the `np` and `psd` tags and
the tree walk, but it reuses the private parser and so inherits part of the
problem. An audit written on 2026-10-31 sits on two unmerged branches and lists
the divergences with a proposed order. This spec turns that audit into a staged
change, verified against the current code, and isolates the one part that
changes persisted grade semantics so it ships on its own. Every statement about
the standard comes from that audit document or from the public checker's code;
it is marked "to confirm against the RFC text" where the repository does not
establish it.

## Current state

Sources read: the code cited below, and the audit document
`docs/dmarc-rfc9989-compatibility.md` on branches
`bot/d42b7827-the-app-s-private-dmarc-diagnost` and
`bot/d42b7827-the-app-s-private-dmarc-diagnost-revision` (not on `main`; each
branch also touches `TODO.md` and `TODO_LOG.md`). The `-revision` branch is the
later of the two: it rewrites the "Visible effect" paragraph with exact point
changes and merges the old steps 1 and 2 into one release, because accepting `t`
without applying it would award 50 points to `p=reject; t=y`. Read with
`git show <branch>:docs/dmarc-rfc9989-compatibility.md`.

What the audit says the standard changed (taken from the document, not confirmed
here): `pct` is removed and `t` replaces it, with `t=y` acting one level below
the published policy; `np`, `psd` are new; a missing or invalid `p` with a valid
`rua` is treated as `p=none`; discovery walks up the DNS tree instead of using
the Public Suffix List; unknown tags must be ignored. All of this is "to confirm
against the RFC text" (the audit cites sections 4.7, 4.10.1 and appendices A.6,
C.5.2 of the new specification).

Private path (what the code does today):

- Entry: `deriveDmarcSummary` joins the TXT chunks, calls `extractDmarcWarnings`
  and `parseDmarcPolicy`, and sets
  `dmarcValid = dmarc !== null && dmarcWarnings.length === 0`
  (`src/services/diagnostics/deriveDmarcSummary.ts:7-18`).
- Tag set: `VALID_DMARC_TAGS` is
  `v, p, sp, rua, ruf, adkim, aspf, pct, fo, rf, ri`
  (`src/services/diagnostics/validDmarcTags.ts:1-13`). `t`, `np` and `psd` are
  absent.
- `extractDmarcWarnings` emits `Unknown tag "<name>"` for any other tag
  (`src/services/diagnostics/extractDmarcWarnings.ts:38-40`), and
  `Required tag "p" (policy) is missing.` when `p` is absent (`:46-48`). Both
  make the record invalid.
- Policy reading: `parseDmarcPolicy` is `/p=([a-z]+)/i` over the whole record
  (`src/services/diagnostics/parseDmarcPolicy.ts:1-4`), so in a record where
  `sp=` or `np=` comes first it can return that value. In `p=reject; sp=none`
  the first match is correct (`p=` appears first); the substring problem arises
  for `sp=none; p=reject` and `np=none; p=reject`, where the regex matches the
  `p=` inside `sp=` or `np=` first and returns `none` (derived from the regex;
  the audit reports the same from a probe, which was not re-run here). The regex
  has no anchor, so any `p=` inside another tag or value matches.
- `pct`: `parseDmarcPct` reads `pct=(\d{1,3})`, 100 when absent or out of range
  (`src/services/diagnostics/parseDmarcPct.ts:2-8`). `scoreDmarcPolicy`
  subtracts 10 when the policy is not `none` and `pct < 100`, and 5 without a
  `rua` (`src/services/diagnostics/scoreDmarcPolicy.ts:9-20`).
  `describeDmarcDeductions` explains it as "leaves the rest of the mail
  unenforced" (`src/services/diagnostics/describeDmarcDeductions.ts:16-18`).
- Base points: reject 50, quarantine 35, none 15
  (`src/constants/diagnostics/dmarcPolicyPoints.ts:2-6`).
- Score: `scoreDmarc` returns 0 for no record, a flat 5 for an invalid record,
  else `scoreDmarcPolicy` (`src/services/diagnostics/scoreDmarc.ts:14-41`; the
  DMARC maximum is 50, `src/constants/diagnostics/domainScoreWeights.ts:8`). The
  invalid case returns before the policy is ever looked at, so every record with
  `t`, `np` or `psd` gets 5.
- Defaults shown to users still list `pct`, `rf`, `ri`
  (`src/services/diagnostics/dmarcDefaultTags.ts:2-9`).
- Discovery: the record is read from `_dmarc.<domain>` only
  (`src/services/diagnostics/getDomainDnsRecords.ts:33`). No search above it.
  (`getDomainDnsRecords.ts` was grepped for the query line; the rest of the file
  was not read.)
- Persistence: `domain_diagnostics` holds one row per domain with `grade`,
  `percentage`, `resolved`, `protocols` and `checked_at`
  (`src/lib/db/schema/domain-diagnostics.ts:10-21`) and
  `storeDiagnosticsOverviewCheck` upserts the latest run
  (`src/services/diagnostics/storeDiagnosticsOverviewCheck.ts:5-20`). There is
  no history of scores, so a rubric change moves each domain's stored grade on
  its next run and needs no migration. The migration that created the table is
  `drizzle/0045_domain_diagnostics.sql`, a plain `CREATE TABLE` with columns
  `domain_id`, `checked_at`, `resolved`, `grade`, `percentage`, `protocols`.

Public path (what is already handled):

- `getEffectivePublicDmarcRecord` applies `t=y`: `reject` becomes `quarantine`,
  anything else becomes `none`
  (`src/services/public-check/getEffectivePublicDmarcRecord.ts:3-9`).
- `buildInheritedPublicDmarcCheck` leaves a record with `np` unscored with an
  explanatory note and otherwise applies `sp ?? p`
  (`src/services/public-check/buildInheritedPublicDmarcCheck.ts:5-28`); the tree
  walk honours `psd`
  (`src/services/public-check/discoverInheritedPublicDmarc.ts:23-33`,
  `src/services/public-check/getPublicDmarcPsdFlag.ts:4`).
- `parsePublicDmarcPolicy` calls the private `deriveDmarcSummary`, drops
  `Unknown tag ` warnings and reads `p` and `pct` from the parsed tag list
  rather than by substring
  (`src/services/public-check/parsePublicDmarcPolicy.ts:4-27`, tag reads at
  `:14-20`). `pct` is kept: `scorePublicDmarcPolicy` is
  `30 + round(bonus * pct / 100)` with bonus 20 for reject and 10 for quarantine
  (`src/services/public-check/scorePublicDmarcPolicy.ts:3-8`), the "conservative
  pct scoring" the backlog item mentions.
- `buildPublishedDmarcCheck` runs the testing-flag rewrite first and then the
  parse and score
  (`src/services/public-check/buildPublishedDmarcCheck.ts:7-16`).

So the two paths differ in three ways: the public path ignores unknown tags and
applies `t=y`, the private one rejects them and ignores `t`; the public score
scales the bonus by `pct` while the private one subtracts a flat 10; the public
checker walks up the tree, the private one does not. Any change to
`VALID_DMARC_TAGS`, `extractDmarcWarnings` or tag parsing changes the public
checker as well, because of the shared `deriveDmarcSummary` call.

Tests that touch this area (by name only; contents not read):
`test/dmarcParserHardening.test.ts`, `test/parseDmarcTags.test.ts`,
`test/diagnosticsAiDnsPrompt.test.ts`, `test/publicCheckRoute.test.ts`.

## Design

Ship in two releases so the grade-moving change is isolated and reversible.

Release 1: correctness without moving grades for valid records.

1. Accept `t`, `np`, `psd` in `VALID_DMARC_TAGS`, and downgrade `Unknown tag`
   from an invalidating warning to a note that does not set `dmarcValid` false.
   Unknown tags must be ignored per the audit (to confirm against the RFC text).
   `parsePublicDmarcPolicy` already filters those warnings, so the public path
   is unchanged.
2. Read `p` from the parsed tag list (the technique `parsePublicDmarcPolicy`
   already uses), not by regex, in `parseDmarcPolicy`.
3. Keep a record with `t` failing validation until Release 2 lands. The audit
   states why: accepting `t` while ignoring it would score `p=reject; t=y` at 50
   although receivers apply quarantine. This keeps Release 1 from raising any
   score on a misreading. Constraint from the code: `parsePublicDmarcPolicy`
   drops only warnings that start with `Unknown tag ` and then requires no
   remaining issues (`parsePublicDmarcPolicy.ts:8-9,22`), so a new `t` warning
   with a different prefix would make the public checker reject `t=y` records
   that it scores today (`getEffectivePublicDmarcRecord.ts:5`). Keep the `t`
   guard in the private path only (for example in `scoreDmarc`), or keep the
   `Unknown tag ` prefix for it.

Release 2: policy semantics (persisted grades move).

1. Apply the testing flag in the private path through the same function the
   public checker uses, `getEffectivePublicDmarcRecord`, moved to a shared
   location (`src/utils/dmarc/`) so neither side imports the other's service
   directory. The effective policy then feeds `scoreDmarc` and the finding
   state.
2. Treat a missing `p` as `none` when a valid `rua` exists, as the audit
   describes (to confirm against the RFC text); this also changes the public
   result and needs a public test.
3. `pct` rubric: decide between (a) dropping the 10-point deduction and treating
   `pct=0` like `t=y`, (b) keeping the deduction for legacy receivers, or (c)
   adopting the public scoring (`bonus * pct / 100`) so both rubrics agree.
   Recommended: (c), the smallest way to make the two scores comparable, with
   the `pct` explanation labelled legacy. This is the owner decision named
   below.
4. Discovery: call the public tree walk for monitored subdomains without their
   own record and show the inherited source. Larger; keep as a third release if
   Release 2 grows.
5. Copy and defaults: describe `t`, `np`, `psd`; mark `pct`, `rf`, `ri` as
   legacy in `dmarcDefaultTags` and `dmarcTagDescriptions`; make the record
   generator and the AI prompt examples stop emitting `pct=100` (the audit lists
   `buildDmarcRecord` and the AI system prompt; not opened here).

Alternatives rejected:

- One release: bundles the grade changes with the parser fix and removes the
  option to roll back only the rubric.
- Fork a private parser from the public one: duplicates logic the two paths
  already share through `deriveDmarcSummary`.
- Rescore stored history: nothing is stored beyond the latest run, so there is
  nothing to rescore.

## Data model

No change. `domain_diagnostics` keeps only the latest grade and percentage
(`src/lib/db/schema/domain-diagnostics.ts:10-21`) and recomputes on the next
run. No new migration; existing `drizzle/0045_domain_diagnostics.sql` is not
touched (it is applied on shared databases and must not be edited). Persisted
grades will change after Release 2 without any stored-data migration; state that
in the changelog.

## Steps

Release 1:

1. Edit `src/services/diagnostics/validDmarcTags.ts` to add `t`, `np`, `psd`.
2. Edit `src/services/diagnostics/extractDmarcWarnings.ts` so an unknown tag
   yields a note outside the validity warnings; keep `t` invalidating until
   Release 2 (an explicit guard with a comment).
3. Rewrite `src/services/diagnostics/parseDmarcPolicy.ts` to read the `p` tag by
   name; reuse `parseDmarcTags`.
4. Tests (below).

Release 2:

5. Move `getEffectivePublicDmarcRecord` to `src/utils/dmarc/` and import it from
   both services. It imports `getPublicDmarcTags`
   (`src/services/public-check/getPublicDmarcTags.ts`), which must move with it;
   `buildPublishedDmarcCheck.ts` is its only other caller.
6. Apply it in `deriveDmarcSummary` or `scoreDmarc`, remove the `t` guard.
7. Implement the `pct` decision in
   `src/services/diagnostics/scoreDmarcPolicy.ts` and
   `describeDmarcDeductions.ts`.
8. Update `dmarcDefaultTags.ts`, `dmarcTagDescriptions.ts` and the generator and
   AI prompt text.
9. Write the changelog entry and a compatibility note (move the audit document
   from the branch to `docs/` once its claims are confirmed).

## Acceptance checks

- Table-driven test over the records in the audit's table (each with a `rua`):
  parsed policy, `dmarcValid`, finding state and points before and after, for
  `p=reject; t=y`, `p=quarantine; t=n`, `p=reject; np=reject`,
  `p=reject; psd=n`, `sp=none; p=reject`, `np=none; p=reject`,
  `p=reject; pct=50`, no `p`, `p=bogus`, and `p=reject; foo=bar`.
- `test/dmarcParserHardening.test.ts` and `test/parseDmarcTags.test.ts` still
  pass unchanged for Release 1 (they may need edits for Release 2).
- Public parity test: `parsePublicDmarcPolicy` returns the same `valid`,
  `policy` and `percentage` as before for the same inputs after Release 1.
- A test that the private score of a record equals the public score's policy
  component for every row, if option (c) is chosen.
- `pnpm run check:ci` passes.
- Observable: after Release 1, a record with `np=` or `psd=` shows as valid in
  the app; after Release 2, `p=reject; t=y` shows as quarantine-level.

## Risks and open questions

- Grades on the diagnostics index move on the first check after Release 2. The
  audit's figures (reject loses 15 points and quarantine 20 when one level
  lower; invalid records currently at 5 rise to their policy score) were not
  re-derived here beyond the constants cited; verify with the table test.
- The audit's account of the standard is its own; to confirm against the RFC
  text before shipping Release 2, in particular the effect of `t=y`, the default
  for a missing `p`, and the treatment of an invalid `p`.
- Whether aggregate reports from receivers on the new standard carry `t` or `np`
  in `policy_published` is unresolved (the audit says it needs a separate
  check). The report-side parser reads only `p`, `sp`, `pct`, `adkim`, `aspf`
  (`src/utils/domains/parsePolicyPublished.ts:15-21`).
- The private diagnostics also feed AI prompts that forward warnings (per the
  audit); a record that is valid but tells the model it is broken is fixed by
  Release 1, but the prompt files were not opened here.
- Owner decision: which `pct` rubric (a, b or c) the app adopts.
