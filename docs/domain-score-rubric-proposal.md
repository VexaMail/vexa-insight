# Domain score rubric proposal

Status: proposal, awaiting the owner's decision (2026-11-13). Nothing here is
implemented. The scorer is unchanged until the owner picks one of the two paths
in [Decision needed](#decision-needed).

## The problem

`computeDomainScore` (`src/services/diagnostics/computeDomainScore.ts`) is a
plateau. Since the 2026-09 rescore the weights are SPF 25, DKIM 25, DMARC 50,
plus MTA-STS 5, TLS-RPT 3 and BIMI 2 as a bonus capped at 100. Every domain with
one SPF record, one valid DKIM selector and `p=none` with `rua` scores exactly
**65 (C)**. Without `rua` it scores 60. The TODO item was written when that
plateau sat at 55. The checks behind the plateau are coarse:

| Check | What it gives full credit for                                   | What it ignores                                                                                                            |
| ----- | --------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| SPF   | exactly one `v=spf1` record (`deriveSpfSummary`)                | `+all`, `?all` or no `all`, more than 10 DNS lookups (a permerror at every receiver), void lookups, unparseable mechanisms |
| DKIM  | at least one selector with a usable key                         | 1024-bit RSA when 2048 is recommended (`assessDkimRsaKeyStrength` already warns about it)                                  |
| DMARC | policy points (50/35/15), minus 10 for `pct` and 5 for no `rua` | `sp` weaker than `p`, `ruf`/`fo`, alignment mode                                                                           |

The diagnostics already compute every ignored signal: `spfTree.lookupCount` and
`exceedsLookupLimit`, `spfValidationCategories`,
`dkimParsedRecords[].keyLengthBits` and `warnings`, and `dmarcTags`. Making the
score discriminate takes no new DNS queries.

## Decision needed

TODO.md has had a standing decision since 2026-07-26: **match PowerDMARC
exactly**, treating any divergence as a bug. That is blocked on reference scores
only the owner can capture from a PowerDMARC account. While parity is the rule,
adding deductions that PowerDMARC may not apply would be a bug by definition, so
this proposal was written and not implemented.

1. **Keep parity.** The owner supplies PowerDMARC's score for 5 to 10 domains
   with different configurations: `-all` and `~all`, an SPF record over 10
   lookups, 1024-bit and 2048-bit DKIM, `p=none`, `quarantine`, `reject`, with
   and without `rua`. The weights get fitted to those scores, and the reference
   set is pinned in `test/computeDomainScore.test.ts`.
2. **Drop parity and adopt our own rubric**, the one below. It needs no external
   data and can be built and pinned in one pass.

Recommendation: option 2. Vexa can only reproduce PowerDMARC's scores by
reverse-engineering a closed product. Its own rubric can say why each point was
lost, which the per-check breakdown in `DomainScoreBadge` already shows.

## Proposed rubric (option 2)

The 100-point core and the 5/3/2 bonus stay, so grade boundaries
(`scoreToGrade`) and stored percentages keep their meaning. Each core check
keeps its maximum. Deductions apply only to a record that is otherwise valid,
and each deduction becomes one note in the check's `detail`.

### SPF (25)

| Condition                                             | Points         |
| ----------------------------------------------------- | -------------- |
| No record                                             | 0 (unchanged)  |
| More than one record                                  | 10 (unchanged) |
| `+all` (authorizes the whole internet)                | 0              |
| More than 10 DNS lookups (receivers return permerror) | 5              |
| `?all`, or no `all` and no `redirect=`                | -10            |
| 9 or 10 lookups (one include away from breaking)      | -3             |
| Otherwise (`-all` or `~all`, at most 8 lookups)       | 25             |

Rows giving a fixed number (0, 5, 10) take precedence, from the top row down;
the two deductions stack, floored at 0. `~all` and `-all` score the same. With
DMARC enforcing, SoftFail is the usual advice, and the public checker already
treats it as a pass.

### DKIM (25)

Score the strongest valid selector.

| Condition                    | Points        |
| ---------------------------- | ------------- |
| No usable key                | 0 (unchanged) |
| Best key is RSA 1024 to 2047 | 18            |
| RSA 2048 or more, or Ed25519 | 25            |

### DMARC (50)

Keep the policy base (reject 50, quarantine 35, none 15), the `pct` deduction of
10 and the missing-`rua` deduction of 5. Add one:

| Condition                                                         | Points |
| ----------------------------------------------------------------- | ------ |
| `sp` explicitly weaker than `p` (for example `p=reject; sp=none`) | -5     |

Alignment mode is left out on purpose. Relaxed alignment is the RFC default and
the usual recommendation, so rewarding `adkim=s`/`aspf=s` would push operators
toward breaking legitimate subdomain mail. The `pct` versus RFC 9989 `t=` call
already has its own TODO entry and is not part of this decision.

### Effect on the plateau

Domains that all score 65 today:

| Configuration (`p=none`, `rua` present) | Today | Proposed |
| --------------------------------------- | ----- | -------- |
| `~all`, 6 lookups, 2048-bit DKIM        | 65    | 65       |
| `~all`, 10 lookups, 2048-bit DKIM       | 65    | 62       |
| `~all`, 6 lookups, 1024-bit DKIM        | 65    | 58       |
| `?all`, 6 lookups, 1024-bit DKIM        | 65    | 48       |
| 12 lookups (permerror), 1024-bit DKIM   | 65    | 38       |
| `+all`, 2048-bit DKIM                   | 65    | 40       |

A clean `p=reject` domain with 2048-bit DKIM still scores 100. A `p=reject`
domain whose SPF breaks with permerror drops to 80 (B). That is the intended
signal: its enforcement depends on DKIM alone.

## Implementation sketch (once decided)

- `scoreSpf` reads the `all` qualifier and `spfTree.lookupCount`, with one
  helper file per rule (`spfAllQualifier`, `spfLookupDeduction`).
- `scoreDkim` scores the strongest valid `keyLengthBits`/`keyType`.
- `scoreDmarcPolicy` adds the `sp` deduction, and `describeDmarcDeductions`
  explains it.
- Pin each row of the plateau table above in `test/computeDomainScore.test.ts`.
- No migration. `domain_diagnostics` stores only the latest run's grade and
  percentage, so the next diagnostics run rescores every domain.
- The public checker scores separately (`buildPublicConfigurationScore`, SPF 50
  and DMARC 50). Whether it should share this rubric is a follow-up, not part of
  this change.
