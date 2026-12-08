# Patch the open Dependabot alerts, starting with fast-xml-parser

## Summary

Eight Dependabot alerts are open. One affects runtime code: `fast-xml-parser`
5.12.0 has a quadratic-time ReDoS fixed in 5.12.1, and the app parses
untrusted report XML received by mail. The others are development-only:
`cross-spawn` (fixed in 7.1.1), `minimatch` (fixed in 11.0.10) and `glob`
(fixed in 14.0.6). The smallest complete fix is to raise the
`fast-xml-parser` range to `^5.12.1`, then close the development alerts by
raising the consumers where a patched release exists and adding capped
`overrides` entries in `pnpm-workspace.yaml` for the rest, following the
existing convention. The alert details come from the backlog note; they were
not re-fetched, so the exact advisory ranges are "not verified".

## Current state

Runtime dependency:

- `package.json:87` declares `"fast-xml-parser": "^5.12.0"`.
- `pnpm-lock.yaml:238-240` resolves it to `5.12.0` for the importer, and
  `pnpm-lock.yaml:4125` and `pnpm-lock.yaml:10060` hold the package and
  snapshot entries for `fast-xml-parser@5.12.0`. It is the only version in the
  lockfile.
- Two source files use it, both with the same options
  (`ignoreAttributes: true`, `parseTagValue: false`, `trimValues: true`,
  `processEntities: false`):
  - `src/utils/dmarc/parser.ts:1-8` exports the shared `parser` instance.
  - `src/utils/ips/extractIpRawRecords.ts:17-22` builds its own instance and
    calls `parser.parse(rawXml)` at line 25 inside a `try/catch`.
- The shared parser is used by `src/utils/dmarc/parseDmarcXml.ts:9` (import)
  and `:21` (`parser.parse(rawXml)`), which is the ingestion path for report
  XML. The XML originates from mail attachments, so it is attacker-controlled.
- `test/parseDmarcXmlFixtures.test.ts:59` already relies on parser behaviour
  ("may coerce all-digit ids to number"), so the parse suite is the natural
  regression check for the bump.
- Whether `processEntities: false` avoids the vulnerable code path is not
  verified; the fix is the version bump regardless.
- The `overrides` block in `pnpm-workspace.yaml` starts at line 25. Its
  header comment says each override is reviewed individually and that
  `SECURITY.md` holds the rationale per package; `SECURITY.md` exists but
  `rg` finds no `override`, `glob` or `minimatch` mention in it.

Development dependencies, derived from `pnpm-lock.yaml` with `rg` (pnpm was
not run, so there is no `pnpm why` output):

- `cross-spawn` has one version, `7.0.6` (`pnpm-lock.yaml:3462`, `:9255`). The
  only snapshot that lists it is `eslint@10.14.0` (`pnpm-lock.yaml:9949`).
- `minimatch` has three versions: `10.2.6` (`:5161`), `11.0.8` (`:5165`) and
  `3.1.5` (`:5169`).
  - `10.2.6` is pulled by `eslint` (`:9965`), `@eslint/config-array` (`:7085`),
    `eslint-plugin-sonarjs` (`:9873`), `type-coverage-core` (`:12352`) and
    three `@typescript-eslint/typescript-estree` snapshots (`:8503`, `:8518`,
    `:8533`).
  - `11.0.8` is pulled by `glob@14.0.6` (`:10234`) and by the
    `@typescript-eslint/typescript-estree@8.73.0` snapshot (`:8548`).
  - `3.1.5` is pulled by `glob@7.2.3` (`:10243`), `eslint-plugin-import`
    (`:9776`), `eslint-plugin-jsx-a11y` (`:9804`) and `eslint-plugin-react`
    (`:9837`).
- `glob` has two versions: `14.0.6` (`:4280`, already the fixed release; pulled
  by `@sentry/bundler-plugins` at `:8061`) and `7.2.3` (`:4284`, flagged as
  deprecated for known vulnerabilities). `glob@7.2.3` is reached only through
  `rimraf@3.0.2` (`:11862`), which `chrome-launcher@0.13.4` depends on
  (`:9117`). `chrome-launcher@0.13.4` is in turn pulled by `@lhci/cli`
  (`:7320`), the Lighthouse toolchain. A second `chrome-launcher@1.2.2` is
  also locked (`:10860`) and does not reach `glob@7`.
- Existing overrides in `pnpm-workspace.yaml` are capped per major
  (`'brace-expansion@1'`, `'js-yaml@3'`, `'qs@6'`, `'undici@8'`, `'zod@4'`,
  `'glob@13': ^14.0.2` at line 66, the last line of the file). A comment in
  the block (lines 35-36) says an unbounded `>=` range "resolves to the next
  major and reintroduces the advisory".
- Several remote Dependabot branches already touch these packages. Branches
  `production-minor-patch-9d14c57b02`, `-b1379a11f9`, `-d4bf3db904` and
  `-dd63b8d1d1` set `"fast-xml-parser": "^5.12.1"`; branches
  `development-minor-patch-1a114cd771` and `-84e8bdf0e1` lock `minimatch`
  `11.0.10`. None of the inspected branches locks a `cross-spawn` other than
  `7.0.6`. Most of these branches appear superseded (many sibling branches
  share group names); whether they still merge cleanly is not verified.
  Verified with `git show` on the remote branches: the four production
  branches carry `^5.12.1` in `package.json`, the two development branches
  carry `minimatch@11.0.10` in `pnpm-lock.yaml`, and all 22 `npm_and_yarn`
  branches with a lockfile list only `cross-spawn@7.0.6`.

## Design

1. Raise `fast-xml-parser` to `^5.12.1` in `package.json` and refresh the
   lockfile. Prefer merging or cherry-picking the newest production group
   Dependabot branch if it still rebases cleanly, otherwise edit by hand.
   This closes the only runtime alert and needs no code change.
2. `cross-spawn`: raise the consumer first. `eslint` is the only dependent;
   if a current `eslint` release already requires `cross-spawn@^7.1.1`, the
   `eslint` bump (or a lockfile refresh) is enough. Otherwise add
   `'cross-spawn@7': ^7.1.1` to `overrides`, capped to the 7 line like the
   other entries.
3. `minimatch`: the alert names `11.0.10` as the fix. The 11 line is
   reachable by refreshing the lockfile (a Dependabot branch already locks
   it). For the `10` and `3` lines it is "not verified" whether a patched
   release exists. If the advisory covers them, there are two choices: raise
   the parents (`eslint-plugin-import`, `-jsx-a11y`, `-react`, `eslint`,
   `type-coverage-core`) or override. Do not add an uncapped override, since
   `minimatch` 11 requires Node `20 || >=22` (`pnpm-lock.yaml:5167`) and
   changes the API shape used by the 3.x consumers.
4. `glob`: add `'glob@7': ^14.0.6` only if the Lighthouse toolchain still
   works with a glob 14 for `rimraf@3`; this crosses majors for a CJS
   consumer. The safer option is to raise `chrome-launcher` (or the
   Lighthouse package that pins it) so `rimraf@3` and `glob@7` disappear. The
   existing `'@puppeteer/browsers'` override comment records that this
   toolchain was verified with `lhci healthcheck`; reuse that check.

Alternatives rejected: ignoring the development-only alerts (they are only
exploitable on Windows or by feeding hostile patterns, but the backlog asks
for zero open alerts and `pnpm run audit:check` gates at `moderate`);
unbounded `>=` overrides (documented as harmful in the file); replacing
`fast-xml-parser` (out of proportion to a patch release).

## Data model

No change. This is a dependency update; no schema, migration or stored data is
affected.

## Steps

1. Check the live alert list (`gh api` on the Dependabot alerts endpoint, read
   only) and copy only package names and patched versions, never reporter
   data, into the commit message.
2. In `package.json:87` set `"fast-xml-parser": "^5.12.1"`.
3. Update `pnpm-lock.yaml` through the package manager (not by hand). Prefer
   `pnpm update fast-xml-parser` followed by a lockfile refresh for the
   development packages.
4. For each development alert still open after step 3, add one capped entry to
   the `overrides` block in `pnpm-workspace.yaml` with a comment naming the
   advisory, matching the style of the existing entries. Pick targets from the
   dependency list above.
5. Run `pnpm audit:check` (baseline-audit) and compare with the alert list.
6. Update `SECURITY.md` only if it lists per-package notes. It has no
   mention of `fast-xml`, `override`, `glob` or `minimatch`, so no change is
   expected.
7. Close the backlog task with `tadu close` and the evidence below.

## Acceptance checks

- `rg -n "fast-xml-parser@" pnpm-lock.yaml` shows only versions `>= 5.12.1`.
- `rg -n "^  (cross-spawn|minimatch|glob)@" pnpm-lock.yaml` shows no version
  below the fixed release of its line.
- `pnpm run test` passes, in particular `test/parseDmarcXmlFixtures.test.ts`.
- `pnpm run check:ci` passes, including `knip`, `deps:graph` and `build`
  related gates.
- `pnpm run audit:check` reports no moderate or higher finding.
- `lhci healthcheck` still resolves the toolchain after any `chrome-launcher`,
  `rimraf` or `glob` change.
- The Dependabot alert list for the repository shows the eight alerts as
  fixed after the push.

## Risks and open questions

- A `minimatch` or `glob` override can break ESLint plugins or Lighthouse at
  run time rather than at install time; the major-capped overrides and the
  `lhci healthcheck` check limit that.
- Alerts may be closed by an upstream parent release rather than an override;
  prefer that path because overrides need maintenance.
- Whether patched releases exist for `minimatch` 3 and 10 is not verified.
- The `^5.12.1` bump should land alone and first, because it is the only
  runtime exposure and must not wait on the development tooling work.
- Dependabot may already open a PR that supersedes this; check the open PR
  list before editing the lockfile.
